import './style.css'
import {createElement,Volume2,VolumeX,BookOpen,Settings,RotateCcw,Lightbulb,Sparkles,X,CircleCheck,ChevronDown} from 'lucide'
import {names,color,label,matches,generate,solve} from './boards.js'
import {Shuffle} from 'lucide'
import {emblem,coin} from './art.js'
import {layout,update} from './scene.js'
const $=s=>document.querySelector(s), dialog=$('dialog')
const state={sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,access:false}
try{
 const saved=JSON.parse(localStorage.getItem('deseos1'))??{}
 for(const key of ['sound','motion','access','challenge'])if(key in saved)state[key]=saved[key]
 state.bits=saved.bits??saved.positions?.random
}catch{}
const resume=!!state.challenge
if(!resume)state.challenge=generate()
function save(){try{localStorage.setItem('deseos1',JSON.stringify(state))}catch{}}
let bits,rows,ok,audio
function tone(frequencies){
 if(!state.sound||!window.AudioContext)return
 audio??=new AudioContext()
 audio.resume()
 frequencies.forEach((f,i)=>{
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.095
  o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.09,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.35)
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.36)
 })
}
function icon(id,svg){const el=$('#'+id);el.querySelector('svg')?.remove();el.prepend(createElement(svg))}
$('#logo').append(emblem())
$('#menu').append(createElement(ChevronDown))
icon('random',Shuffle)
function randomGame(){
 state.challenge=generate(rows)
 delete state.bits
 start()
}
$('#random').onclick=randomGame
for(const [id,svg] of Object.entries({help:BookOpen,settings:Settings,reset:RotateCcw,check:Sparkles,hint:Lightbulb}))icon(id,svg)
function sound(){
 icon('sound',state.sound?Volume2:VolumeX)
 $('#sound').title=state.sound?'Silenciar':'Activar sonido'
}
sound()
function refresh(){
 ok=rows.map(c=>matches(c,bits))
 $('#progress').replaceChildren(createElement(CircleCheck),ok.filter(Boolean).length+' de '+rows.length+' cartas cumplidas')
 document.querySelectorAll('.card').forEach((el,i)=>{
  el.setAttribute('aria-label','Carta '+(i+1)+'. '+rows[i].map(label).join(', ')+'. '+(ok[i]?'Cumplida':'Pendiente'))
 })
 document.querySelectorAll('.coin').forEach((el,i)=>{
  el.title=names[i]+' '+color(i,bits[i])+' · Girar'
  el.setAttribute('aria-label',el.title)
 })
 state.bits=bits;save()
}
function redraw(){layout(rows,bits,ok,state.access)}
function start(){
 dialog.close()
 rows=state.challenge.rows
 bits=state.bits??[...state.challenge.initial]
 $('main').className=({4:'multi four',6:'multi six'})[rows.length]??'multi'
 $('#cards').innerHTML=rows.map((_,i)=>'<div role="img" class="card" data-i="'+i+'"></div>').join('')
 $('#coins').innerHTML=bits.map((_,i)=>'<button class="coin" data-i="'+i+'"></button>').join('')
 document.querySelectorAll('.coin').forEach((el,i)=>el.onclick=()=>{
  bits[i]=!bits[i];tone(bits[i]?[660,880]:[440,330]);refresh();update(bits,ok,state.motion)
 })
 refresh();redraw();window.scrollTo(0,0)
}
function popup(title,body,options=[]){
 dialog.innerHTML='<button class="close" title="Cerrar"></button><h2>'+title+'</h2>'+body
 $('.close').append(createElement(X));$('.close').onclick=()=>dialog.close()
 options.forEach(([text,action,style='option'])=>{
  const button=document.createElement('button');button.textContent=text;button.className=style
  button.onclick=action;dialog.append(button)
 })
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.onclick=e=>{if(e.target===dialog&&!dialog.matches(':hover'))dialog.close()}
const back=()=>dialog.close()
function menu(){
 popup('Tres Deseos','',[
 ['Nuevo problema aleatorio',randomGame],
 ['Cómo jugar',help],['Ajustes',settings],['Volver a la mesa',back,'primary']])
}
function settings(){
 popup('Ajustes','',[
 ...[['sound','Sonido'],['motion','Animaciones'],['access','Letras A y R en las fichas']].map(([key,title])=>[title+' · '+(state[key]?'Sí':'No'),()=>{
  state[key]=!state[key];save();sound();redraw();settings();if(key==='sound')tone([550])
 }]),['Listo',back,'primary']])
}
function welcome(){
 popup('Tres Deseos','<div class="sample"></div><p>Pulsa el <b>Sol</b>, la <b>Luna</b> o la <b>Estrella</b> para cambiar su color entre rojo y azul.</p><p>Cada carta pide tres deseos. <b>Basta con cumplir uno por carta.</b> Por ejemplo, el Sol azul cumple todas las cartas que piden «Sol azul».</p><p>Consigue que todas las cartas estén cumplidas a la vez y pulsa <b>Comprobar</b>. Si ninguna combinación funciona, elige «Creo que es imposible».</p>',[
 [resume?'Continuar partida':'Jugar',back,'primary'],...(resume?[['Nuevo problema aleatorio',randomGame]]:[])])
 names.forEach((name,i)=>$('.sample').append(coin(i,i!==1,state.access)))
}
function help(){
 popup('Cómo jugar','<p>Gira el Sol, la Luna o la Estrella para cumplir al menos un deseo de cada carta. Cada giro afecta a todas las cartas.</p><p>Por ejemplo, la primera carta pide '+rows[0].map(label).join(', ')+'. Basta con que coincida una ficha.</p><p>Cuando todas estén cumplidas a la vez, pulsa Comprobar. Si ninguna combinación funciona, elige «Creo que es imposible» y explica por qué.</p>',[['Entendido',back,'primary']])
}
function review(){
 const head=names.slice(0,bits.length).map(name=>'<th>'+name+'</th>').join('')
 const cases=Array.from({length:2**bits.length},(_,k)=>{
  const b=bits.map((_,j)=>!!(k&(1<<j)))
  const failed=rows.flatMap((r,i)=>matches(r,b)?[]:[i+1])
  const cells=b.map((value,i)=>'<td class="'+(value?'blue':'red')+'">'+color(i,value)+'</td>').join('')
  return '<tr>'+cells+'<td>'+(failed.join(', ')||'✓')+'</td></tr>'
 })
 popup('Combinaciones','<p>La última columna indica qué cartas fallan. Una marca ✓ señala una solución.</p><table><thead><tr>'+head+'<th>Fallan</th></tr></thead><tbody>'+cases.join('')+'</tbody></table>',[['Volver a la mesa',back,'primary'],['Otro problema aleatorio',randomGame]])
}
function win(){
  const count=solve(rows).length
  tone([523,659,784,1047])
  const result=count===0?'Las ocho combinaciones quedan descartadas.':count===1?'Solo hay una solución.':'Hay '+count+' soluciones.'
  return popup('¡Reto resuelto!','<p>Cada carta descarta una combinación distinta de las ocho posibles. '+result+'</p>',[
   ['Otro problema aleatorio',randomGame,'primary'],['Revisar combinaciones',review],['Volver a la mesa',back]])
}
$('#check').onclick=()=>{
 if(ok.every(Boolean))return win()
 tone([290,220])
 const i=ok.indexOf(false)
 popup('Aún quedan deseos','<p>La carta '+(i+1)+' necesita al menos uno de estos deseos.</p><p>'+rows[i].map(label).join(' · ')+'</p>',[['Seguir jugando',back,'primary'],['Pedir una pista',hint]])
}
function hint(){
 const text='La primera carta solo falla con '+rows[0].map(n=>label(-n)).join(', ')+'. Haz lo mismo con las demás. ¿Queda alguna de las ocho combinaciones?'
 popup('Pista','<p>'+text+'</p>',[['Volver a la mesa',back,'primary']])
}
$('#impossible').onclick=()=>{
 const wrong=()=>popup('Revisa tu argumento','<p>Una misma ficha puede cumplir varias cartas y cada carta solo necesita una coincidencia. Comprueba cuántas combinaciones descartan las cartas.</p>',[['Volver a la mesa',back,'primary']])
 popup('¿Por qué es imposible?','<p>Elige el argumento que lo demuestra.</p>',[
 ['Hay más cartas que fichas.',wrong],
 ['Cada combinación deja alguna carta sin cumplir.',()=>solve(rows).length===0?win():popup('Sí hay una solución','<p>Queda al menos una combinación que ninguna carta descarta.</p>',[['Ver pista',hint],['Seguir jugando',back,'primary']])],
 ['Dos cartas piden colores distintos para la misma ficha.',wrong]])
}
$('#sound').onclick=()=>{state.sound=!state.sound;sound();save();tone([660])}
$('#menu').onclick=menu;$('#help').onclick=help;$('#settings').onclick=settings;$('#hint').onclick=hint
$('#reset').onclick=()=>{delete state.bits;tone([440]);start()}
await Promise.all([document.fonts.load('600 18px Cinzel'),document.fonts.load('600 18px Lora'),document.fonts.load('400 16px Lora')])
start()
welcome()
let timer
window.onresize=()=>{clearTimeout(timer);timer=setTimeout(redraw,90)}
