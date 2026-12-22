import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { songs, gameAudio } from '../src/setlist.js'

const read = file => readFile(file, 'utf8')
const license = await read('node_modules/three/LICENSE')
await build({
  entryPoints: ['src/main.js'],
  outfile: 'build/game.js',
  bundle: true,
  loader: { '.webp': 'dataurl' },
  minify: true,
  legalComments: 'none',
  banner: { js: '/*! three.js\n' + license + '*/' },
  target: ['safari15', 'chrome100']
})

// The regular entry point works in Wamp. The same game also ships as one portable file.
const art = await readFile('assets/club.webp', 'base64')
const script = await read('build/game.js')
let page = await read('index.html')
for (const path of ['styles/menu.css', 'styles/viewfinder.css']) {
  const css = (await read(path)).replaceAll('../assets/club.webp', 'data:image/webp;base64,' + art)
  page = page.replace('<link rel="stylesheet" href="' + path + '">', () => '<style>' + css + '</style>')
}
// Keep large data blocks below the menu even when playing the standalone file.
const model = await readFile('assets/models/singer-game.glb', 'base64')
const embedded = ['<script type="model/gltf-binary" id="singer-model">data:model/gltf-binary;base64,' + model + '</script>']
for (const song of songs) {
  const data = await readFile(gameAudio(song), 'base64')
  embedded.push('<script type="audio/mp4" id="track-' + song.id + '">data:audio/mp4;base64,' + data + '</script>')
}
page = page.replace('href="assets/club.webp"', () => 'href="data:image/webp;base64,' + art + '"')
  .replace(/<script>if \(location\.protocol[^\n]+<\/script>/, '')
  .replace('<script defer src="build/game.js"></script>', '')
  .replace('</body>', () => embedded.join('\n') + '<script>' + script + '</script></body>')
await writeFile('build/giovanni.html', page)
console.log('Built build/game.js and build/giovanni.html')
