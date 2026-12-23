import {label} from './boards.js'
const tau=2*Math.PI
function canvas(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function noise(c,intensity){
 const a=c.getImageData(0,0,c.canvas.width,c.canvas.height)
 for(let i=0;i<a.data.length;i+=4){
  const k=(Math.random()+Math.random()-1)*intensity
  for(let j=0;j<3;j++)a.data[i+j]+=k
 }
 c.putImageData(a,0,0)
}
function gradient(g,...colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function circle(c,x,y,r,fill,line,width=1){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function path(c,d,fill,line,w=1){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
function glint(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r)
 path(c,'M0 -1 Q.1 -.1 .78 0 Q.1 .1 0 1 Q-.1 .1 -.78 0 Q-.1 -.1 0 -1',col);c.restore()
}
const gold=['#fff2ad','#f4bd55','#fff0a0','#ac6426','#fdd884']
function symbol(c,k,x,y,size,fill,edge){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 c.lineJoin='round'
 if(k===1){
  for(let i=0;i<16;i++){
   c.rotate(tau/16)
   path(c,i%2?'M-4 -29 Q-6 -36 2 -45 Q0 -39 4 -29Z':'M-4.5 -29 L0 -52 L4.5 -29Z',fill,edge,.85)
  }
  circle(c,0,0,25,fill,edge,1)
  circle(c,0,0,21,null,'#fff5cd88',1.3)
 }else if(k===2){
  path(c,'M11 -44 A45 45 0 1 0 43 18 A39 39 0 0 1 11 -44Z',fill,edge,1.3)
  glint(c,24,-19,13,fill);glint(c,8,-4,5,fill);glint(c,39,-32,4,fill)
 }else if(k===3){
  for(let i=0;i<5;i++){
   c.rotate(tau/5)
   path(c,'M0 -50 L13 -18 L0 0 L-13 -18Z',fill,edge,.9)
   path(c,'M0 -49 L13 -18 L0 0Z','#57231833')
  }
 }else path(c,'M-30 30 A19 19 0 0 1 -29 -8 A29 29 0 0 1 27 -10 A21 21 0 1 1 29 30Z',fill,edge,1)
 c.restore()
}
export function emblem(){
 let c=canvas(180);symbol(c,2,90,90,168,gradient(c.createLinearGradient(0,0,0,170),...gold),'#c89142');return c.canvas
}
export function coin(i,b,accessible){
 let c=canvas(512), ring=(r,f,s,w)=>circle(c,256,256,r,f,s,w)
 const metal=gradient(c.createLinearGradient(70,0,410,510),...gold)
 ring(256,metal);ring(248,null,'#9b591d',4);ring(237,null,'#fff6bb',5)
 ring(224,gradient(c.createRadialGradient(204,146,0,247,246,236),...(b?['#419ef4','#1d66be','#103d8c','#071e59']:['#fa6652','#ce3230','#9c1726','#540c1a'])),'#774315',6)
 noise(c,21)
 ring(214,null,metal,4);ring(182,null,'#ffecaa88',2)
 for(let a=0;a<48;a++){
  let x=256+198*Math.cos(a*tau/48),y=256+198*Math.sin(a*tau/48)
  if(a%6===0)glint(c,x,y,14,metal);else circle(c,x,y,3.3,metal)
 }
 c.shadowBlur=8;c.shadowOffsetY=9;c.shadowColor='#210b09bb'
 symbol(c,i+1,256,250,302,gradient(c.createLinearGradient(0,110,0,414),'#fff9ce','#ffe091','#efac3d','#ffe296'),'#fff1a7')
 if(accessible){c.fillStyle='white';c.font='bold 54px Lora';c.textAlign='center';c.fillText(b?'A':'R',256,418)}
 return c.canvas
}
export function card(row,index,ok,w,h){
 const W=1080,H=Math.round(W*h/w),c=canvas(W,H),compact=w<265
 c.fillStyle=gradient(c.createRadialGradient(520,H*.4,30,520,H*.4,614),'#fffae7','#f9eccb','#e6c891')
 c.fillRect(0,0,W,H);noise(c,17)
 const ink='#946330'
 for(const [d,t] of [[22,4],[33,1.8]]){
  c.strokeStyle=ink;c.lineWidth=t;c.beginPath();c.roundRect(d,d,W-d*2,H-d*2,22);c.stroke()
 }
 for(let a of [1,-1])for(let b of [1,-1]){
  c.save();c.translate(a<0?W:0,b<0?H:0);c.scale(a,b)
  path(c,'M24 113 Q25 27 131 24 Q65 21 53 53 Q23 64 24 113',ink)
  glint(c,63,63,24,ink);c.restore()
 }
 function title(t,y,s,f,font='Lora'){
  c.textAlign='center';c.textBaseline='middle';c.font='600 '+s+'px '+font;c.fillStyle=f;c.fillText(t,540,y)
 }
 title('Carta '+(index+1),H*.159,compact?64:53,'#654125','Cinzel')
 for(let x of [1,-1]){
  c.save();c.translate(540,H*.155);c.scale(x,1)
  path(c,'M169 0H388',null,'#b68b49',2);glint(c,176,0,12,ink);c.restore()
 }
 row.forEach((n,j)=>{
  let x=201+j*339,y=H*.423
  const colors=n>0?['#368bca','#165396','#14396f']:['#ea6144','#be3229','#92211d']
  symbol(c,Math.abs(n),x,y,Math.min(214,H*.31),gradient(c.createLinearGradient(x,y-95,x,y+95),...colors),colors[2])
  c.fillStyle=colors[2];c.font='600 '+(compact?59:48)+'px Lora';c.fillText(label(n),x,H*.67,313)
  if(j<2){
   c.fillStyle='#b68747';c.fillRect(x+169,H*.33,2,H*.225);glint(c,x+170,H*.443,12,ink)
  }
 })
 c.save();c.translate(540,H*.84)
 const col=ok?'#216348':'#795733'
 c.fillStyle=ok?'#d7e3bb':'#ebd7b2';c.beginPath();c.roundRect(-202,-44,404,88,44);c.fill()
 circle(c,-143,0,25,ok?col:null,col,4)
 if(ok)path(c,'M-158 0l11 11 19 -23',null,'#fffde7',6)
 c.font='600 49px Lora';c.fillStyle=col;c.fillText(ok?'Cumplida':'Pendiente',32,2)
 c.restore();return c.canvas
}
export function table(canvas,w,h){
 const c=canvas.getContext('2d'),d=Math.min(devicePixelRatio,1.5)
 canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
 c.fillStyle=gradient(c.createRadialGradient(w/2,h*.44,0,w/2,h*.44,Math.max(w*.65,h*.78)),'#21665e','#114c46','#072e30','#03161b')
 c.fillRect(0,0,w,h)
 noise(c,24)
 const r=Math.min(w*.467,h*.79),cx=w/2,cy=h*.56
 c.save();c.translate(cx,cy)
 for(let rad of [r,r-6,r-29,r*.76])circle(c,0,0,rad,null,'#dfba6942')
 for(let j=0;j<180;j++){
  c.rotate(tau/180)
  c.fillStyle='#e3c47c55'
  if(j%15===0)glint(c,0,r-17,12,'#efca7a99')
  else c.fillRect(0,r-23,1,j%5?5:12)
 }
 c.restore()
 let seed=214
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let j=0;j<300;j++){
  let x=w*rand(),y=h*rand()
  if(Math.abs(x-w/2)<w*.23)continue
  if(j%10===0)glint(c,x,y,3+rand()*7,'#f3d48895')
  else circle(c,x,y,.45+rand(), '#ffe5a284')
 }
 for(let side of [-1,1]){
  c.save();c.translate(cx+side*w*.374,h*.46);c.globalAlpha=.41
  c.rotate(side*.23)
  const pts=[[-65,-99],[-91,-54],[-34,-26],[4,43],[85,79],[63,16],[4,43],[-42,95]]
  c.beginPath()
  for(let [x,y] of pts)c.lineTo(x*side,y)
  c.strokeStyle='#e0c586';c.stroke()
  for(let [x,y] of pts){circle(c,x*side,y,3,'#ffdd8f');glint(c,x*side,y,10,'#ffe092')}
  c.restore()
 }
 // Curved hardwood rail
 let depth=Math.min(48,w*.039)
 for(let j=0;j<depth;j++){
  c.beginPath();c.moveTo(0,h-depth+j);c.quadraticCurveTo(cx,h+depth*.26+j,w,h-depth+j)
  c.strokeStyle=j<3?'#c08c4b':j<8?'#231810':'hsl(22 46% '+(16+rand()*8+9*Math.sin(j/7))+'%)'
  c.lineWidth=2;c.stroke()
 }
}
