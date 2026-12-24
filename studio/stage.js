import * as T from 'three'
import { studioEnvironment } from './env.js'
import { createMojo } from './mojo.js'

const stage = document.querySelector('.stage')
const canvas = stage.querySelector('canvas')
const actor = stage.querySelector('button')
const motion = document.querySelector('#motion')
const hero = document.querySelector('.hero')
const confetti = document.querySelector('.confetti')
const toss = document.querySelector('#toss')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = reduced.matches
let visible = true
let time = 0, thrown = -2, frame = 0, last = 0, look = 0
let draw
const colors = ['#ffbf16','#f75b3d','#2375e1','#fff8eb','#20b698']
const pieces = []
// Confetti has a stable starting distribution, including for reduced motion.
function paper(i) {
  const el = document.createElement('i')
  el.style.backgroundColor = colors[(i+Math.floor(i/3))%colors.length]
  confetti.append(el)
  return el
}
for (let i=0; i<40; i++) {
  const x = 9+(i*37.541)%82
  const y = 10+(i*11.854)%61
  if (y>47 && x>25 && x<75) continue
  const el = paper(i)
  el.style.cssText += ';left:'+x+'%;top:'+y+'%;--turn:'+i*71+'deg;animation-delay:-'+i*.82+'s'
  el.style.setProperty('--y', y+'%')
  if (i%4===1) el.className='curl'
}
function celebrate() {
  if (paused) {
    const bubble=document.querySelector('#reaction')
    bubble.textContent = bubble.textContent ? '' : 'Class of 2026!'
    return
  }
  if (time-thrown<.95) return
  thrown = time
  hero.classList.add("celebrating")
  if (!draw) {
    stage.querySelector('.still').animate([{translate:'0 0'},{translate:'0 -7%'},{translate:'0 0'}],{duration:530})
  }
  wake()
  for (let i=0;i<70;i++) {
    const el=paper(i)
    el.className='spark'
    pieces.push({el, vx:(Math.random()-.5)*94,vy:12+Math.random()*47,start:time})
  }
}
function animate(now) {
  frame = 0
  if (!visible) return
  if(!paused && now-last<1000/48 && !pieces.length){wake();return}
  const dt = Math.min(.05,(now-last)/1000)
  last = now
  if(!paused) time += dt
  if(time-thrown >= 1 && hero.classList.contains("celebrating")) hero.classList.remove("celebrating")
  if (draw) draw(time,dt,{look,throwTime:time-thrown,still:paused})
  for(let i=pieces.length-1;i>=0;i--){
    const p = pieces[i], t=time-p.start
    if (t>1.8) {p.el.remove();pieces.splice(i,1);continue}
    p.el.style.transform='translate('+p.vx*t+'vw,'+(55*t*t-p.vy*t)+'vh) rotate('+p.vx*18*t+'deg)'
  }
  if (!paused && (draw || pieces.length)) frame = requestAnimationFrame(animate)
}
function wake() {
  if (!frame && visible) frame=requestAnimationFrame(animate)
}
function sync(){
  motion.setAttribute('aria-label',paused ? 'Play animation' : 'Pause animation')
  motion.title=motion.getAttribute('aria-label')
  hero.classList.toggle('paused',paused)
  document.querySelector('#reaction').textContent=''
  if (paused) {
    thrown=-2
    for (const p of pieces.splice(0)) p.el.remove()
  }
  wake()
}
function model(context) {
  const renderer = new T.WebGLRenderer({canvas,context,antialias:true,alpha:true})
  const scene = new T.Scene()
  scene.environment = studioEnvironment(renderer)
  scene.environmentIntensity = .48
  const camera = new T.OrthographicCamera(-1.04,1.04,1.04,-1.04,.1,12)
  camera.position.set(0,1.82,6)
  camera.lookAt(0,.85,0)
  scene.add(new T.HemisphereLight(0xfffbef,0xffc380,.83))
  function light(color,power,x,y,z) {
    const lamp=new T.DirectionalLight(color,power)
    lamp.position.set(x,y,z)
    scene.add(lamp)
  }
  light(0xfff4dc,1.68,-3,4,3)
  light(0xffecb9,3.9,-3,3,-3)
  light(0xb1daff,2.5,3,1,-2)
  const mojo=createMojo()
  scene.add(mojo.group)
  for(let i=0;i<40;i++)mojo.update(0,.025,{look:0,throwTime:2})
  draw=(t,dt,pose)=>{
    mojo.update(t,dt,pose)
    renderer.render(scene,camera)
    stage.classList.add('ready')
  }
  new ResizeObserver(()=>{
    const size=Math.min(1280,Math.round(canvas.clientWidth * Math.min(2,devicePixelRatio||1)))
    if (size) renderer.setSize(size,size,false)
    wake()
  }).observe(canvas)
  canvas.addEventListener('webglcontextlost',()=>{draw=null;stage.classList.remove('ready')})
  window.addEventListener('pointermove',e=>{
    if (!paused && visible) look=e.clientX/innerWidth-.5
  })
}
motion.onclick=()=>{paused=!paused;sync()}
actor.onclick=toss.onclick=celebrate
new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(hero)
const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(context)model(context)
sync()
