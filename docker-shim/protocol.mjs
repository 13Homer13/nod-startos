// Frames on the exec socket: one type byte, a 32-bit length, then the payload.
// Client to agent: A (JSON argv), I (stdin bytes), E (stdin closed).
// Agent to client: O (stdout), X (stderr), C (JSON exit code).
export const socketPath = '/run/nod-exec/agent.sock'
const maxFrame = 4 * 1024 * 1024

export function frame(type, payload = Buffer.alloc(0)) {
  const header = Buffer.alloc(5)
  header.write(type, 0, 'latin1')
  header.writeUInt32BE(payload.length, 1)
  return Buffer.concat([header, payload])
}

/** Returns a data handler that calls onFrame(type, payload), throwing on an oversized frame. */
export function reader(onFrame) {
  let pending = Buffer.alloc(0)
  return (chunk) => {
    pending = pending.length ? Buffer.concat([pending, chunk]) : chunk
    while (pending.length >= 5) {
      const length = pending.readUInt32BE(1)
      if (length > maxFrame) throw new Error('The frame is too large.')
      if (pending.length < 5 + length) return
      const type = pending.toString('latin1', 0, 1)
      const payload = pending.subarray(5, 5 + length)
      pending = pending.subarray(5 + length)
      onFrame(type, payload)
    }
  }
}

/** Forwards source to write(), pausing source while target is full. */
export function forward(source, target, write) {
  source.on('data', (chunk) => {
    if (target.destroyed || write(chunk) !== false) return
    source.pause()
    const resume = () => {
      target.off('drain', resume)
      target.off('close', resume)
      source.resume()
    }
    target.on('drain', resume)
    target.on('close', resume)
  })
}
