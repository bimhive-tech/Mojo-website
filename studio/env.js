import * as THREE from 'three'

// The studio the characters are reflected in: a dark room with soft boxes.
// Nothing here is seen directly; it only shapes highlights on lacquer and beads.
export function studioEnvironment(renderer) {
  const scene = new THREE.Scene()
  scene.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(40, 40, 40),
      new THREE.MeshBasicMaterial({ color: 0x060607, side: THREE.BackSide }),
    ),
  )
  const panel = (w, h, pos, color, power) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(0, 0.6, 0)
    scene.add(m)
  }
  panel(11, 7, [-7, 8, 9], '#fff2e2', 12) // key soft box, high front left
  panel(7, 9, [10, 2.5, 6], '#dfe7ff', 1.1)
  panel(16, 9, [0, 2, 14], '#fff4e6', 0.55) // a broad card behind the camera, for faces that look straight at it // cool fill, front right
  panel(12, 3, [0, 12, 1], '#ffffff', 2.6) // overhead strip
  panel(2.2, 10, [-10, 3, -8], '#ffdcae', 7) // warm rim, back left
  panel(2.2, 10, [10, 3, -8], '#fff6ea', 6) // rim, back right
  panel(24, 24, [0, -7, 0], '#3b2f22', 0.7) // floor bounce
  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(scene, 0.03).texture
  pmrem.dispose()
  return tex
}
