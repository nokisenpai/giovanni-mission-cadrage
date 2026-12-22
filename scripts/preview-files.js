import { createReadStream, statSync } from 'node:fs'
import { pipeline } from 'node:stream'
import { createGzip } from 'node:zlib'
import { songs, gameAudio } from '../src/setlist.js'

const files = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['styles/menu.css', 'text/css'],
  ['styles/viewfinder.css', 'text/css'],
  ['assets/club.webp', 'image/webp'],
  ['build/game.js', 'text/javascript'],
  ['assets/models/singer-game.glb', 'model/gltf-binary'],
  ...songs.map(song => [gameAudio(song), 'audio/mp4'])
])

export const gameFiles = [...files.keys()]

// Mobile Safari probes recordings with byte ranges before playing them.
export function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header)
  if (!match || (!match[1] && !match[2])) return
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (start <= end) return { start, end }
}

export function serveFile(path, request, response) {
  const type = files.get(path)
  if (!type) return response.writeHead(404).end()
  const file = new URL('../' + path, import.meta.url)
  const info = statSync(file, { throwIfNoEntry: false })
  if (!info?.size) return response.writeHead(404).end()
  const { size, mtimeMs } = info
  const etag = '"' + size + '-' + Math.floor(mtimeMs) + '"'
  response.setHeader('Referrer-Policy', 'no-referrer')
  response.setHeader('Content-Type', type)
  response.setHeader('Cache-Control', 'private, no-cache')
  response.setHeader('ETag', etag)
  if (request.headers['if-none-match'] === etag) return response.writeHead(304).end()

  let range
  if (type === 'audio/mp4') {
    response.setHeader('Accept-Ranges', 'bytes')
    if (request.headers.range) {
      range = byteRange(request.headers.range, size)
      if (!range) return response.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
      response.setHeader('Content-Range', 'bytes ' + range.start + '-' + range.end + '/' + size)
    }
  }
  const compressible = type.startsWith('text/') || type === 'model/gltf-binary'
  const compress = compressible && /\bgzip\b/.test(request.headers['accept-encoding'])
  if (compressible) response.setHeader('Vary', 'Accept-Encoding')
  if (type === 'model/gltf-binary') response.setHeader('X-File-Size', size)
  if (compress) response.setHeader('Content-Encoding', 'gzip')
  else response.setHeader('Content-Length', range ? range.end - range.start + 1 : size)
  response.writeHead(range ? 206 : 200)
  if (request.method === 'HEAD') return response.end()
  const input = createReadStream(file, range)
  if (compress) pipeline(input, createGzip({ level: 2 }), response, () => {})
  else pipeline(input, response, () => {})
}
