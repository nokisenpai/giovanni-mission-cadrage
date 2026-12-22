import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Shapes, clearRoom } from '../src/scene/shapes.js'

test('changing rooms releases signs and instanced lights but keeps the shared finishes and glow', () => {
  const fixtures = new T.Group()
  const signs = new T.Group()
  fixtures.add(signs)
  const shared = new Shapes()
  for (const finish of [undefined, 'lit', 'metal']) shared.box(0, 0, 0, 1, 1, 1, 0xffffff, finish)
  shared.build(fixtures)
  const panel = new T.Texture()
  const glow = new T.Texture()
  const sign = new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: panel }))
  const lights = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: glow }), 2)
  signs.add(sign)
  fixtures.add(lights)
  const disposed = new Set()
  function observe(item) {
    item.addEventListener('dispose', () => disposed.add(item))
  }
  for (const item of [panel, glow, lights]) observe(item)
  fixtures.traverse(object => {
    if (!object.isMesh) return
    observe(object.geometry)
    observe(object.material)
  })
  const geometry = fixtures.children.filter(object => object.isMesh).map(object => object.geometry)
  clearRoom(fixtures, glow)
  assert.equal(fixtures.children.length, 0)
  assert.deepEqual(disposed, new Set([...geometry, sign.geometry, sign.material, panel, lights, lights.material]))
})
