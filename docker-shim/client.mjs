#!/usr/bin/env node
// Stands in for the docker CLI in the nod image. Nod only ever runs
// `docker exec -i --user … <container> …`; StartOS has no Docker, so browser
// calls run the bridge here (its socket is shared through /data) and workspace
// calls go to the exec agent, which validates them.
import { spawn } from 'node:child_process'
import { connect } from 'node:net'
import { forward, frame, reader, socketPath } from './protocol.mjs'

const argv = process.argv.slice(2)
const fail = (message) => {
  process.stderr.write(`${message}\n`)
  process.exit(125)
}

const browserCall = 'exec -i --user node nod-browser node /app/bridge.mjs'
const call = argv.join(' ')
if (call === browserCall || call === `${browserCall} --multiplex`) {
  const child = spawn(
    process.execPath,
    ['/opt/nod-exec/bridge.mjs', ...argv.slice(7)],
    { stdio: 'inherit' },
  )
  child.on('error', (error) => fail(error.message))
  child.on('exit', (code) => process.exit(code ?? 1))
} else {
  let code
  const socket = connect(socketPath)
  socket.on('error', (error) =>
    fail(`The workspace is unavailable: ${error.message}`),
  )
  socket.write(frame('A', Buffer.from(JSON.stringify(argv))))
  forward(process.stdin, socket, (chunk) => socket.write(frame('I', chunk)))
  process.stdin.on('end', () => socket.writable && socket.write(frame('E')))
  const receive = reader((type, payload) => {
    const output =
      type === 'O' ? process.stdout : type === 'X' ? process.stderr : undefined
    if (output) {
      if (!output.write(payload)) {
        socket.pause()
        output.once('drain', () => socket.resume())
      }
    } else if (type === 'C') code = JSON.parse(payload.toString()).code
  })
  socket.on('data', receive)
  socket.on('close', () => {
    process.exitCode = code ?? 125
    process.stdin.destroy()
  })
}
