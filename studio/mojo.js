// Mojo: a lacquered gold hexagon. Built to a height of 1, standing on y = 0.
import { graduate, grin } from './graduate.js'
import * as THREE from 'three'
import { Spring, radialTexture } from './util.js'

const A = 0.385 // apothem: half his width across the flats
const HALF_D = 0.15 // half his thickness
const BEVEL = 0.052
const K = 17 // corner softness of the hexagon; higher is sharper
const VERTEX_R = Math.pow(2 * Math.pow(Math.cos(Math.PI / 6), K), -1 / K) * A
const LEGS = 0.165
const CY = LEGS + VERTEX_R // centre of his body above the floor

// A hexagon with softened corners, point up.
function hexRadius(theta) {
  let s = 0
  for (let i = 0; i < 3; i++) s += Math.pow(Math.abs(Math.cos(theta - (i * Math.PI) / 3)), K)
  return Math.pow(s, -1 / K)
}

// One continuous skin: flat face, an embossed line, a rolled edge, the sides and the back.
function bodyGeometry() {
  const zf = HALF_D
  const prof = []
  for (const s of [0, 0.25, 0.5, 0.68, 0.742]) prof.push([s, zf])
  for (let i = 1; i < 14; i++) {
    const u = i / 14
    prof.push([0.75 + u * 0.064, zf + 0.0085 * Math.sin(u * Math.PI) ** 2])
  }
  for (const s of [0.822, 0.845]) prof.push([s, zf])
  const bRel = BEVEL / A
  const n = 14
  for (let i = 0; i <= n; i++) {
    const a = ((i / n) * Math.PI) / 2
    prof.push([1 - bRel + bRel * Math.sin(a), zf - BEVEL + BEVEL * Math.cos(a)])
  }
  prof.push([1, 0])
  for (let i = n; i >= 0; i--) {
    const a = ((i / n) * Math.PI) / 2
    prof.push([1 - bRel + bRel * Math.sin(a), -(zf - BEVEL + BEVEL * Math.cos(a))])
  }
  for (const s of [0.6, 0.3, 0]) prof.push([s, -zf])

  const seg = 192
  const pos = []
  const col = []
  const idx = []
  for (let r = 0; r < prof.length; r++) {
    const [s, z] = prof[r]
    // The plate inside the embossed line is a touch brighter than the frame around it.
    const plate = z > 0 && s < 0.75
    for (let j = 0; j < seg; j++) {
      const th = (j / seg) * Math.PI * 2
      const rad = hexRadius(th) * A * s
      // His faces are very slightly domed, so the lacquer carries a moving highlight.
      const dome = Math.abs(z) >= zf ? 0.016 * (1 - Math.min(1, (s / 0.845) ** 2)) * Math.sign(z) : 0
      pos.push(Math.cos(th) * rad, Math.sin(th) * rad, z + dome)
      if (plate) col.push(1, 1, 1)
      else col.push(0.95, 0.88, 0.78)
      const v = Math.sin(th) * rad
      const y = Math.min(1, (v + .4) / .5)
      const shade = 1 - Math.max(0, v - .19) * 2.4
      col[col.length-3] *= shade * (.76 + .24*y)
      col[col.length-2] *= shade * (.76 + .24*y)
      col[col.length-1] *= shade
    }
  }
  for (let r = 0; r < prof.length - 1; r++)
    for (let j = 0; j < seg; j++) {
      const a = r * seg + j
      const b = r * seg + ((j + 1) % seg)
      const c = (r + 1) * seg + j
      const d = (r + 1) * seg + ((j + 1) % seg)
      idx.push(a, c, b, b, c, d)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export function createMojo() {
  const root = new THREE.Group()
  const hop = new THREE.Group()
  const turn = new THREE.Group()
  const torso = new THREE.Group()
  root.add(hop)
  hop.add(turn)
  turn.add(torso)
  torso.position.y = CY

  const lacquer = {
    color: 0xffc92c,
    roughness: 0.38,
    metalness: 0.08,
    ior: 1.9,
    clearcoat: .45,
    clearcoatRoughness: 0.23,
    envMapIntensity: 1.05,
  }
  const gold = new THREE.MeshPhysicalMaterial({ ...lacquer, vertexColors: true })
  const goldLimb = new THREE.MeshPhysicalMaterial({ ...lacquer, color: 0xf3a90f })
  const shadow = (m) => ((m.castShadow = true), m)

  const body = shadow(new THREE.Mesh(bodyGeometry(), gold))
  torso.add(body)
  body.receiveShadow = false
  const {cap,tassel} = graduate(torso)

  // Face
  const face = new THREE.Group()
  face.position.z = HALF_D + 0.012
  torso.add(face)
  const ball = new THREE.SphereGeometry(1, 32, 24)
  const happy = grin(face)
  const surprise = new THREE.Group()
  face.add(surprise)
  const ink = new THREE.MeshBasicMaterial({color:0x251816})
  for (const side of [-1,1]) {
    const eye = new THREE.Mesh(ball,ink)
    eye.scale.set(.037,.064,.025)
    eye.position.set(.133*side,.058,.014)
    const shine = new THREE.Mesh(ball,new THREE.MeshBasicMaterial({color:0xffffff}))
    shine.position.set(.133*side-.009,.082,.038)
    shine.scale.setScalar(.011)
    surprise.add(eye,shine)
  }
  const o = new THREE.Mesh(ball,ink)
  o.scale.set(.028,.034,.013)
  o.position.set(0,-.05,.016)
  surprise.add(o)
  // Blush
  const blushMat = new THREE.MeshBasicMaterial({
    map: radialTexture([
      [0, 'rgba(255,104,96,0.4)'],
      [0.45, 'rgba(255,104,96,0.22)'],
      [1, 'rgba(255,104,96,0)'],
    ]),
    transparent: true,
    depthWrite: false,
  })
  for (const side of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.084, 40), blushMat)
    b.position.set(side * 0.219, -0.024, 0.0015)
    b.scale.y = 0.78
    face.add(b)
  }

  // Arms: a soft tube and a mitten, hinged at the shoulder.
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.03, 0, 0),
    new THREE.Vector3(0.06, -0.012, 0.012),
    new THREE.Vector3(0.118, -0.07, 0.03),
    new THREE.Vector3(0.143, -0.158, 0.05),
  ])
  const armGeo = new THREE.TubeGeometry(armCurve, 40, 0.031, 18)
  const arms = {}
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group()
    pivot.position.set(side * (A - 0.012), -0.07, 0)
    const arm = new THREE.Group()
    arm.scale.x = side
    arm.add(shadow(new THREE.Mesh(armGeo, goldLimb)))
    const hand = shadow(new THREE.Mesh(ball, goldLimb))
    hand.scale.set(0.066, 0.07, 0.064)
    hand.position.set(0.152, -0.2, 0.056)
    const thumb = new THREE.Mesh(ball, goldLimb)
    thumb.scale.set(0.027, 0.03, 0.027)
    thumb.position.set(side === -1 ? .193 : .106, -.168, .086)
    arm.add(hand, thumb)
    pivot.add(arm)
    torso.add(pivot)
    arms[side] = pivot
  }

  // Legs and shoes stay under him while his body leans.
  const shoeMat = new THREE.MeshPhysicalMaterial({ color: 0x7c4a1b, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 })
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x2c1a0b, roughness: 0.7 })
  for (const side of [-1, 1]) {
    const leg = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.045, 0.20, 24), goldLimb))
    leg.position.set(side * 0.118, 0.19, 0)
    const shoe = shadow(new THREE.Mesh(ball, shoeMat))
    shoe.scale.set(0.082, 0.05, 0.118)
    shoe.position.set(side * 0.122, 0.102, 0.034)
    const sole = new THREE.Mesh(ball, soleMat)
    sole.scale.set(0.08, 0.017, 0.12)
    sole.position.set(side * 0.122, 0.069, 0.034)
    turn.add(leg, shoe, sole)
  }

  const tilt = new Spring(120,14)
  const gaze = new Spring(115,16)
  return {
    group:root,
    update(t,dt,{look,throwTime,still}) {
      const toss = throwTime < 1 ? 4*throwTime*(1-throwTime) : 0
      const hopY = .11*Math.sin(Math.PI * Math.min(1,throwTime*1.2))
      const swing = Math.sin(t*2.9)
      tilt.t = .11 + .028*swing - .15*toss
      gaze.t = look
      turn.rotation.y = .13 + gaze.step(dt)*.28
      torso.rotation.z = tilt.step(dt)
      hop.position.y = .026*swing + hopY
      arms[1].rotation.z = 1.61 + .18*Math.sin(5*t) + .14*toss
      arms[-1].rotation.z = -.51 - .18*swing - 1.55*toss
      cap.position.set(-.018+.09*toss,.221+.40*toss,.012)
      cap.rotation.set(.064,throwTime<1 ? throwTime*Math.PI*2 : 0,.046-.44*toss)
      tassel.rotation.z = .075 + Math.sin(3*t)*.13+.47*toss
      surprise.visible = !still && throwTime < .68
      happy.visible = !surprise.visible
    }
  }
}
