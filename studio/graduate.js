import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Mojo's commencement clothes. The tie and folded lapels follow the lower
// edges of the cell, leaving the whole face free for his reactions.
const cloth = color => new T.MeshStandardMaterial({color,roughness:.73})
const navy = cloth(0x111c35), satin = cloth(0x324366), shirt = cloth(0xfff8ef)
const red = cloth(0xda2236), braid = cloth(0xffbc23)
const black = new T.MeshBasicMaterial({color:0x211712})
function add(parent,geometry,material,x=0,y=0,z=0) {
  const part = new T.Mesh(geometry,material)
  part.position.set(x,y,z)
  parent.add(part)
  return part
}
function panel(parent,points,color,z,depth=.013) {
  const shape = new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  return add(parent,new T.ExtrudeGeometry(shape,{
    depth,bevelSegments:4,bevelThickness:.006,bevelSize:.006
  }),color,0,0,z)
}
function cord(group,points,size,material) {
  const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  add(group,new T.TubeGeometry(curve,32,size,10),material)
}
export function graduate(torso) {
  const cap = new T.Group()
  torso.add(cap)
  const band = add(cap,new T.CylinderGeometry(.305,.394,.146,64),navy,0,.065,0)
  band.scale.z = .82
  add(cap,new T.CylinderGeometry(.392,.399,.015,64),braid,0,-.002,0).scale.z=.82
  const board = add(cap,new RoundedBoxGeometry(.71,.048,.71,4,.014),navy,0,.158,0)
  board.rotation.y = .68
  board.rotation.x = .055
  add(cap,new T.SphereGeometry(.034,24,18),braid,0,.207,0)
  cord(cap,[[0,.209,0],[.17,.195,.11],[.307,.172,.17],[.356,.139,.223],[.367,.025,.325]],.012,braid)
  const tassel = new T.Group()
  cap.add(tassel)
  tassel.position.set(.387,.01,.261)
  add(tassel,new T.SphereGeometry(.025,20,16),braid)
  for(let i=-2;i<3;i++){
    cord(tassel,[[0,-.015,0],[i*.008,-.08,0],[i*.014,-.16,.045]],.008,braid)
  }

  panel(torso,[[-.38,-.10],[0,-.142],[.38,-.10],[.37,-.22],[.05,-.405],[0,-.416],[-.05,-.405],[-.37,-.22]],navy,-.132,.304)
  panel(torso,[[-.18,-.126],[0,-.312],[.18,-.126]],shirt,.178)
  panel(torso,[[-.022,-.165],[.022,-.165],[.044,-.29],[0,-.33],[-.044,-.29]],red,.205)
  for (let i=0;i<3;i++) {
    const y = -.214-i*.032
    panel(torso,[[-.021,y],[.023,y+.017],[.023,y+.014],[-.021,y-.003]],cloth(0xffb2a9),.22,.002)
  }
  for(const side of [-1,1]) {
    const mirror = p=>p.map(([x,y])=>[x*side,y])
    panel(torso,mirror([[.01,-.143],[.13,-.105],[.104,-.194]]),shirt,.192)
    panel(torso,mirror([[.138,-.096],[.211,-.13],[.166,-.174],[.198,-.183],[0,-.346]]),satin,.205)
  }
  panel(torso,[[-.034,-.137],[.034,-.137],[.019,-.179],[-.019,-.179]],red,.219)
  panel(torso,[[.245,-.159],[.273,-.115],[.287,-.135],[.302,-.125],[.32,-.145]],braid,.187)
  add(torso,new RoundedBoxGeometry(.096,.014,.015,2,.005),satin,.283,-.16,.19).rotation.z=.16
  return {cap,tassel}
}

export function grin(parent) {
  const face = new T.Group()
  parent.add(face)
  for(const side of [-1,1]){
    const x = side*.135
    cord(face,[[x-.057,.046,.013],[x,.09,.013],[x+.057,.046,.013]],.017,black)
    for (const j of [-1,1]) add(face,new T.SphereGeometry(.017,20,14),black,x+.057*j,.046,.013)
  }
  const mouth = new T.Shape()
  mouth.moveTo(-.085,-.021)
  mouth.lineTo(.085,-.021)
  mouth.quadraticCurveTo(0,-.173,-.085,-.021)
  add(face,new T.ExtrudeGeometry(mouth,{depth:.004,bevelThickness:.005,bevelSize:.006,bevelSegments:4}),black,0,0,.012)
  return face
}
