import * as T from 'three'
import { paint } from '../shapes.js'

function boards(ctx, ballroom) {
  ctx.fillStyle = '#291221'
  ctx.fillRect(0, 0, 512, 512)
  for (let y = -128; y < 512; y += 16) {
    for (let x = -256; x < 512; x += ballroom ? 256 : 128) {
      const offset = ballroom ? (512 - y) % 256 : y % 32 ? 64 : 0
      for (let i = 0; i <= Number(ballroom); i++) {
        ctx.save()
        ctx.translate(x + offset + i * 144, y)
        if (i) ctx.rotate(Math.PI / 2)
        ctx.fillStyle = 'hsl(' + (ballroom ? 26 : 15) + ',45%,' + ((ballroom ? 34 : 19) + Math.random() * 9) + '%)'
        ctx.fillRect(0, 0, 127.5, 15.5)
        ctx.fillStyle = '#ffcb8b13'
        for (let j = 0; j < 8; j++) ctx.fillRect(Math.random() * 80, Math.random() * 15, Math.random() * 48, 0.8)
        ctx.restore()
      }
    }
  }
}

function tiles(ctx, sea) {
  ctx.fillStyle = sea ? '#bf9f82' : '#3c2220'
  ctx.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = sea ? '#c1b19b' : 'hsl(15,42%,' + (28 + Math.random() * 9) + '%)'
      ctx.fillRect(x + 1, y + 1, 62, 62)
      ctx.save()
      ctx.translate(x + 32, y + 32)
      ctx.rotate(Math.PI / 4)
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2)
        ctx.fillStyle = sea ? '#236070' : '#482227'
        ctx.fillRect(37, -8, 8, 16)
        if (sea) {
          ctx.fillStyle = '#548183'
          ctx.beginPath()
          ctx.ellipse(17, 0, 12, 5, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
    }
  }
}

function disco(ctx) {
  ctx.fillStyle = '#100a22'
  ctx.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      ctx.strokeStyle = ['#9e406c', '#384992', '#306887', '#693f92'][(x / 32 + y / 64) % 4]
      ctx.lineWidth = 2
      ctx.strokeRect(x + 3, y + 3, 58, 58)
      ctx.fillStyle = ctx.strokeStyle + '48'
      ctx.fillRect(x + 4, y + 4, 56, 56)
    }
  }
}

export function floor(s, id) {
  const ballroom = id === 'lambeth-walk'
  const map = paint(512, 512, ctx => {
    if (id === 'danser') disco(ctx)
    else if (id === 'gigi' || id === 'salma') tiles(ctx, id === 'salma')
    else boards(ctx, ballroom)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(4, 4)
  map.center.set(0.5, 0.5)
  if (ballroom || id === 'gigi') map.rotation = Math.PI / 4
  map.anisotropy = 2
  const material = new T.MeshPhongMaterial({ map, specular: 0x332030, shininess: 12, vertexColors: true })
  s.add(new T.PlaneGeometry(15, 15).rotateX(-Math.PI / 2), 0xffffff, 0, 0, 1.5, material)
}
