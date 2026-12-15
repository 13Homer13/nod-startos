// Runs as root in the workspace subcontainer. Builds the workspace's private
// network, then serves the exec calls the stand-in docker client forwards.
// Every command runs unprivileged, inside that network.
import { execFileSync, spawn } from 'node:child_process'
import {
  chmodSync,
  chownSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createServer, isIPv4 } from 'node:net'
import { dirname } from 'node:path'
import { forward, frame, reader, socketPath } from './protocol.mjs'

const nodGroup = 1500
// Root must never look a program up in PATH: both this process's PATH and the
// one Nod sends start with folders the AI can write to.
const ip = '/usr/sbin/ip'
const nft = '/usr/sbin/nft'
const nsenter = '/usr/bin/nsenter'
const readlink = '/usr/bin/readlink'
const run = (command, ...args) =>
  execFileSync(command, args, { stdio: ['ignore', 'inherit', 'inherit'] })

/** Resolves argv to what may run, or throws. Only the forms Nod uses pass. */
export function parse(argv) {
  if (!Array.isArray(argv) || !argv.every((v) => typeof v === 'string'))
    throw new Error('The command is invalid.')
  const rest = [...argv]
  const take = (...expected) => {
    for (const value of expected)
      if (rest.shift() !== value)
        throw new Error('The docker call is not supported.')
  }
  take('exec', '-i', '--user')
  const user = identity(rest.shift())
  const env = {}
  while (rest[0] === '--env') {
    rest.shift()
    const [, name, value] = /^([A-Z_]+)=(.*)$/s.exec(rest.shift() ?? '') ?? []
    if (
      ![
        'HOME',
        'NPM_CONFIG_PREFIX',
        'PIPX_HOME',
        'PIPX_BIN_DIR',
        'PATH',
      ].includes(name)
    )
      throw new Error('The environment is not supported.')
    env[name] = value
  }
  take('--workdir')
  const cwd = rest.shift()
  if (!/^(\/var\/tmp|\/workspace\/[A-Za-z0-9_-]+)$/.test(cwd ?? ''))
    throw new Error('The working directory is not supported.')
  take('nod-workspace')
  if (rest[0] !== '/usr/bin/python3')
    throw new Error('The program is not supported.')
  return { ...user, env, cwd, command: rest }
}

// Uids in a StartOS container stop at 65535. Nod numbers its bots from 100000,
// so they move to 2000-19999, below the connected apps' 20000-59999.
export function identity(user) {
  if (user === 'node') return { uid: 1000, gid: 1000, home: '/home/node' }
  const [, uid, gid] =
    /^(\d{1,10}):(\d{4})$/.exec(user ?? '')?.map(Number) ?? []
  if (gid === 1002 && uid >= 20000 && uid < 60000)
    return { uid, gid, home: '/' }
  if (gid === 1003 && uid >= 100000 && uid < 118000)
    return { uid: uid - 98000, gid, home: '/' }
  throw new Error('The user is not supported.')
}

function startNetwork() {
  const resolver = /^nameserver\s+(\S+)/m.exec(
    readFileSync('/etc/resolv.conf', 'utf8'),
  )?.[1]
  if (!resolver || !isIPv4(resolver))
    throw new Error('No IPv4 DNS resolver was found.')
  // Guards the shared network first, so nothing is forwarded before it is filtered.
  run(nft, '-D', `RESOLVER=${resolver}`, '-f', '/opt/nod-exec/service.nft')
  const holder = spawn(
    '/usr/bin/unshare',
    ['--net', '/usr/bin/sleep', 'infinity'],
    {
      stdio: 'ignore',
    },
  )
  holder.on('exit', () => {
    console.error('The workspace network stopped.')
    process.exit(1)
  })
  const own = execFileSync(readlink, ['/proc/self/ns/net']).toString()
  const deadline = Date.now() + 5000
  const namespace = `/proc/${holder.pid}/ns/net`
  while (execFileSync(readlink, [namespace]).toString() === own)
    if (Date.now() > deadline)
      throw new Error('The workspace network did not start.')
  const inside = (...args) => run(nsenter, `--net=${namespace}`, ...args)
  inside(nft, '-D', `RESOLVER=${resolver}`, '-f', '/opt/nod-exec/workspace.nft')
  try {
    execFileSync(ip, ['link', 'delete', 'nodws0'], { stdio: 'ignore' })
  } catch {
    // Absent unless a previous agent left it behind.
  }
  run(
    ip,
    'link',
    'add',
    'nodws0',
    'type',
    'veth',
    'peer',
    'name',
    'eth0',
    'netns',
    String(holder.pid),
  )
  run(ip, 'address', 'add', '198.18.77.1/30', 'dev', 'nodws0')
  run(ip, 'link', 'set', 'nodws0', 'up')
  inside(ip, 'link', 'set', 'lo', 'up')
  inside(ip, 'address', 'add', '198.18.77.2/30', 'dev', 'eth0')
  inside(ip, 'link', 'set', 'eth0', 'up')
  inside(ip, 'route', 'add', 'default', 'via', '198.18.77.1')
  writeFileSync('/proc/sys/net/ipv4/ip_forward', '1')
  return namespace
}

function serve(socket, namespace) {
  let child
  const finish = (code, message) => {
    if (message) socket.write(frame('X', Buffer.from(`${message}\n`)))
    socket.end(frame('C', Buffer.from(JSON.stringify({ code }))))
  }
  const start = (argv) => {
    const { uid, gid, home, env, cwd, command } = parse(argv)
    child = spawn(
      nsenter,
      [
        `--net=${namespace}`,
        '/usr/bin/setpriv',
        `--reuid=${uid}`,
        `--regid=${gid}`,
        '--clear-groups',
        '--no-new-privs',
        '--inh-caps=-all',
        '--bounding-set=-all',
        '--',
        ...command,
      ],
      { cwd, env: { ...process.env, HOME: home, ...env } },
    )
    child.on('error', (error) => finish(126, error.message))
    child.stdin.on('error', () => {})
    child.stdin.on('drain', () => socket.resume())
    forward(child.stdout, socket, (chunk) => socket.write(frame('O', chunk)))
    forward(child.stderr, socket, (chunk) => socket.write(frame('X', chunk)))
    child.on('close', (code) => socket.destroyed || finish(code ?? 137))
  }
  const receive = reader((type, payload) => {
    if (type === 'A' && !child) start(JSON.parse(payload.toString()))
    else if (type === 'I' && child) {
      if (!child.stdin.write(payload)) socket.pause()
    } else if (type === 'E' && child) child.stdin.end()
    else throw new Error('The request is invalid.')
  })
  socket.on('data', (chunk) => {
    try {
      receive(chunk)
    } catch (error) {
      child?.stdin.end()
      if (!socket.writableEnded) finish(125, error.message)
    }
  })
  socket.on('error', () => {})
  // Nod's supervisor stops its command when its input closes.
  socket.on('close', () => child?.stdin.end())
}

if (process.argv[2] === 'serve') {
  const namespace = startNetwork()
  // Only Nod's own group may reach the socket: a workspace command that could
  // would be able to run as another bot or connected app.
  chownSync(dirname(socketPath), 0, nodGroup)
  chmodSync(dirname(socketPath), 0o750)
  rmSync(socketPath, { force: true })
  createServer((socket) => serve(socket, namespace)).listen(socketPath, () => {
    chownSync(socketPath, 0, nodGroup)
    chmodSync(socketPath, 0o660)
    console.info('The workspace is ready.')
  })
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.on(signal, () => process.exit(0))
}
