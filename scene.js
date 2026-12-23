import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {table,coin,card} from './art.js'
const canvas=document.querySelector('#scene'),main=document.querySelector('main')
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const renderer=gl&&new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.OrthographicCamera()
const items=[]
const cache=new Map()
function paint(key,draw){
 if(!cache.has(key)){
  const texture=new T.CanvasTexture(draw())
  texture.colorSpace=T.SRGBColorSpace
  cache.set(key,texture)
 }
 return cache.get(key)
}
function mat(map){return new T.MeshBasicMaterial({map})}
let frame
export function layout(row,bits,ok,access){
 cancelAnimationFrame(frame)
 for(let m of items){
  scene.remove(m);m.geometry.dispose();m.material.forEach(a=>a.dispose())
 }
 items.length=0
 cache.forEach(t=>t.dispose());cache.clear()
 const {width:w,height:h}=main.getBoundingClientRect()
 table(document.querySelector('#felt'),w,h)
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
 camera.position.z=800;camera.updateProjectionMatrix()
 if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false)}
 else {canvas.width=w*2;canvas.height=h*2}
 for(let el of document.querySelectorAll('.card,.coin')){
  const {left,top,width,height}=el.getBoundingClientRect(),i=+el.dataset.i
  const isCoin=el.classList.contains('coin')
  let m
  if(isCoin){
   let faces=[true,false].map(b=>mat(paint(i+':'+b,()=>coin(i,b,access))))
   m=new T.Mesh(new T.CylinderGeometry(width/2,width/2,9,96),[new T.MeshBasicMaterial({color:0xb16a22}),...faces])
   m.rotation.x=Math.PI/2-.14+(bits[i]?0:Math.PI)
   m.target=m.rotation.x
   // Keep the reverse face upright after flipping.
   faces.forEach(({map},j)=>{map.center.set(.5,.5);map.rotation=(j?-1:1)*Math.PI/2})
  }else{
   const edge=()=>new T.MeshBasicMaterial({color:0xc2a473})
   m=new T.Mesh(new RoundedBoxGeometry(width,height,4,3,2),[edge(),edge(),edge(),edge(),mat(null),edge()])
   m.updateCard=b=>{m.material[4].map=paint('card'+i+b,()=>card(row[i],i,b,width,height))}
   m.updateCard(ok[i])
  }
  m.position.set(left+width/2-w/2,h/2-top-scrollY-height/2,0)
  Object.assign(m,{i,isCoin,el,width,height})
  items.push(m);scene.add(m)
 }
 draw()
}
function draw(){
 if(renderer)return renderer.render(scene,camera)
 const c=canvas.getContext('2d')
 c.clearRect(0,0,canvas.width,canvas.height)
 for(let m of items){
  const {width:w,height:h,isCoin}=m,s=Math.sin(m.rotation.x)
  c.save();c.scale(2,2);c.translate(canvas.width/4+m.position.x,canvas.height/4-m.position.y)
  if(isCoin)c.scale(1,Math.abs(s))
  c.beginPath();c.roundRect(-w/2,-h/2,w,h,isCoin?w/2:5);c.clip()
  c.drawImage(m.material[isCoin?(s>0?1:2):4].map.image,-w/2,-h/2,w,h);c.restore()
 }
}
export function update(bits,ok,motion){
 cancelAnimationFrame(frame)
 for(let m of items){
  if(!m.isCoin)m.updateCard(ok[m.i])
  else{
   m.start=m.rotation.x
   if((Math.sin(m.target)>0)!==bits[m.i])m.target+=Math.PI
  }
 }
 const start=performance.now()
 function animate(){
  const p=motion?Math.min(1,(performance.now()-start)/370):1
  for(let m of items)if(m.isCoin){
   m.rotation.x=m.start+(m.target-m.start)*(.5-.5*Math.cos(p*Math.PI))
   m.scale.setScalar(1+Math.min(1,Math.abs(m.start-m.target))*.09*Math.sin(p*Math.PI))
  }
  draw()
  if(p<1)frame=requestAnimationFrame(animate)
 }
 animate()
}
