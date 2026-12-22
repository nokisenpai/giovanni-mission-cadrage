// Source times in seconds. A two-part edit overlaps by the stated crossfade.
export const recordings = [
  { id: 'danser', title: 'Laissez-moi danser', parts: [[119.12, 292.22]], bpm: 133.3 },
  { id: 'lambeth-walk', title: 'Le Lambeth Walk', parts: [[0, 151.7]], bpm: 97.2 },
  { id: 'ciao-bambina', title: 'Ciao ciao Bambina', parts: [[2.55, 170.95]], bpm: 117.1 },
  { id: 'gigi', title: 'Gigi l’Amoroso', parts: [[0, 76.98], [385.78, 437.18]], crossfade: 0.2, bpm: 97.7 },
  { id: 'vie-en-rose', title: 'La Vie en rose', parts: [[131.65, 255.95]], bpm: 95.9 },
  { id: 'salma', title: 'Salma Ya Salama', parts: [[6.6, 182.7]], bpm: 79.2 },
  { id: 'eighteen', title: 'Il venait d’avoir 18 ans', parts: [[1.05, 173.75]], bpm: 82.8 }
]

// Keep the family reference player intact when the playable selection changes.
const playlist = ['vie-en-rose', 'gigi', 'salma', 'lambeth-walk', 'danser']
export const songs = playlist.map(id => recordings.find(track => track.id === id))

export function isUnlocked(id, getBest) {
  const index = songs.findIndex(song => song.id === id)
  return index === 0 || (index > 0 && getBest(songs[index - 1].id) !== undefined)
}

export function durationOf(song) {
  const seconds = song.parts.reduce((sum, [a, b]) => sum + b - a, 0) - (song.crossfade || 0)
  return Math.round(seconds * 1000) / 1000
}

export function gameAudio(song) {
  return 'assets/audio/game/' + song.id + '.m4a'
}
