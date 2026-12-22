import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { byteRange, serveFile } from '../scripts/preview-files.js'

test('audio ranges handle the iPhone probe, seeking, and requests past the end', () => {
  assert.deepEqual(byteRange('bytes=0-1', 42), { start: 0, end: 1 })
  assert.deepEqual(byteRange('bytes=10-', 42), { start: 10, end: 41 })
  assert.deepEqual(byteRange('bytes=-7', 42), { start: 35, end: 41 })
  assert.deepEqual(byteRange('bytes=12-99', 42), { start: 12, end: 41 })
  for (const range of ['bytes=-', 'bytes=42-', 'bytes=9-3', 'bytes=-0']) {
    assert.equal(byteRange(range, 42), undefined)
  }
})

test('the preview loads a small menu and serves only approved game files', async t => {
  const server = createServer((req, res) => serveFile(req.url.slice(1), req, res))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const get = (path, headers) => fetch('http://127.0.0.1:' + server.address().port + '/' + path, { headers })
  const menu = await get('index.html', { 'Accept-Encoding': 'gzip' })
  assert.equal(menu.headers.get('Content-Encoding'), 'gzip')
  const html = await menu.text()
  assert.ok(html.length < 15000)
  assert.ok(!html.includes('base64,'))
  assert.match(html, /build\/game\.js/)
  const cached = await get('index.html', { 'If-None-Match': menu.headers.get('etag') })
  assert.equal(cached.status, 304)
  const probe = await get('assets/audio/game/vie-en-rose.m4a', { Range: 'bytes=0-1' })
  assert.equal(probe.status, 206)
  assert.equal((await probe.arrayBuffer()).byteLength, 2)
  for (const path of ['src/main.js', 'references/index.html', 'assets/models/singer.glb',
    'build/giovanni.html', 'assets/audio/game/eighteen.m4a', 'assets/audio/game/ciao-bambina.m4a']) {
    assert.equal((await get(path)).status, 404, path)
  }
})
