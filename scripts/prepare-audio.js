import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { recordings as songs, durationOf, gameAudio } from '../src/setlist.js'
import { INTRO } from '../src/scene/intro.js'

const ffmpeg = process.env.FFMPEG || 'ffmpeg'
mkdirSync('assets/audio/game', { recursive: true })
for (const song of songs) {
  const length = durationOf(song)
  if (length + INTRO > 180) throw new Error('Song too long: ' + song.id)
  const source = 'assets/audio/' + song.id + '.m4a'
  const trim = ([a, b]) => '[0:a]atrim=start=' + a + ':end=' + b + ',asetpts=PTS-STARTPTS'
  const cut = song.parts.length === 1 ? trim(song.parts[0])
    : trim(song.parts[0]) + '[a];' + trim(song.parts[1]) + '[b];[a][b]acrossfade=d=' + song.crossfade
  const ramp = song.id === 'lambeth-walk' ? 0.03 : 0.32
  const filter = cut + ',afade=in:d=' + ramp + ',afade=out:st=' + (length - 0.42) +
    ':d=0.42,loudnorm=I=-16:LRA=14:TP=-4,aresample=44100[out]'
  const file = gameAudio(song)
  execFileSync(ffmpeg, ['-v', 'error', '-nostdin', '-y', '-xerror', '-i', source,
    '-filter_complex', filter, '-map', '[out]', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', file])
  execFileSync(ffmpeg, ['-v', 'error', '-nostdin', '-xerror', '-i', file, '-f', 'null', '-'])
  console.log(file, length, 's')
}
