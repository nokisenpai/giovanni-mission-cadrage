import { readFile, writeFile } from 'node:fs/promises'
import { recordings as setlist, durationOf } from '../src/setlist.js'

// Bundle small summaries so the review page also works from file:// without a server.
const read = async name => JSON.parse(await readFile('references/data/' + name + '.json', 'utf8'))
const songs = await read('cues')
for (const song of songs) {
  const track = await read(song.id)
  const edit = setlist.find(item => item.id === song.id)
  if (song.duration !== track.durationSeconds || song.bpm !== track.tempoEstimateBpm ||
      song.cues.some((cue, i) => cue.end <= cue.start || cue.start !== (song.cues[i-1]?.end ?? 0)) ||
      song.cues.at(-1).end !== song.duration || edit.parts.some(([, end]) => end > song.duration)) {
    throw new Error('Invalid timeline for ' + song.id)
  }
  song.parts = edit.parts
  song.gameLength = durationOf(edit)
  song.wave = track.mixRmsDbfs.map(db => Math.round(100 * Math.min(1, 10 ** (db / 32))))
  song.points = {}
  for (const frame of track.frames) {
    // Only show the upper-body joints relevant to microphone and free-hand gestures.
    song.points[Math.round(frame.t * track.poseRateHz)] = frame.pose.slice(3, 9)
      .map(joint => joint ? [Math.round(joint[0] * 1000), Math.round(joint[1] * 1000)] : null)
  }
  song.counts = track.counts
  song.poseRateHz = track.poseRateHz
}
await writeFile('references/data/edits.json', JSON.stringify(setlist.map(edit => {
  let time = 0
  const segments = edit.parts.map(([start, end]) => {
    const segment = { sourceStart: start, sourceEnd: end, gameStart: +time.toFixed(3) }
    time += end - start - (edit.crossfade || 0)
    return segment
  })
  return { id: edit.id, duration: durationOf(edit), crossfade: edit.crossfade || 0, segments }
}), null, 2) + '\n')
await writeFile('references/catalog.js', 'const performances = ' + JSON.stringify(songs) + '\n')
