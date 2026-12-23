export const names=['Sol','Luna','Estrella']
export const color=(i,b)=>b?'azul':i===0?'rojo':'roja'
export const label=n=>names[Math.abs(n)-1]+' '+color(Math.abs(n)-1,n>0)
const all=Array.from({length:8},(_,k)=>[1,2,3].map(n=>k&(8>>n)?-n:n))
export const matches=(card,bits)=>card.some(n=>bits[Math.abs(n)-1]===(n>0))
export const positions=all.map(row=>row.map(n=>n>0))
export const solve=rows=>positions.filter(b=>rows.every(r=>matches(r,b)))

export function generate(previous=[]){
 const pool=[...all]
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 let count=[4,6,7,8][Math.floor(Math.random()*4)]
 const same=count===previous.length && pool.slice(0,count).every(r=>previous.some(p=>p.join()===r.join()))
 if(same)count=count===8?7:count===4?6:count+1
 const rows=pool.slice(0,count)
 const failed=rows[Math.floor(Math.random()*count)]
 return {rows,initial:failed.map(n=>n<0)}
}
