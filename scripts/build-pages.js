import { copyFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { gameFiles } from './preview-files.js'

// Publish only the files served by the mobile preview, with the same relative URLs.
for (const file of gameFiles) {
  const destination = join('build/pages', file)
  await mkdir(dirname(destination), { recursive: true })
  await copyFile(file, destination)
}
console.log('Staged', gameFiles.length, 'files for GitHub Pages')
