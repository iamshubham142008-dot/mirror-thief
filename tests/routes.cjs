const vm=require('node:vm')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {rooms,step,guard,beams,sees}=vm.runInNewContext(readFileSync(__dirname+'/../src/world.js','utf8')+'\n;({rooms,step,guard,beams,sees})')
const paths=[
 'UUUUURURRURRURUUUUUUUULLLLL',
 'UUUUUUUUULLLLLLLUUUUUUUURRRRRR',
 'UUUUURRRURRRRURRRRLLLLUUUUUUUUUU',
 'URRRRRRRRURRRRRUUUUUURRRRRRRRUUUUUUUUUU',
 'UUULLLLLLLUUUUULLLULUUUUUUUUURRRRRRURRRR'
]
const directions={U:[0,-1],L:[-1,0],R:[1,0],D:[0,1]}
function play(level,path){
 const p={...level.spawn}
 let frame=0
 for(const ch of path)for(let j=0;j<10;j++){
  const result=step(level,p,...directions[ch],++frame/60)
  if(result)return result
 }
}
rooms.forEach((level,i)=>{
 for(let j=0;j<=420;j++)assert.equal(step(level,{...level.spawn},0,0,j/60),undefined,level.name+' unsafe start')
 assert.equal(play(level,paths[i]),'won',level.name)
})
assert.equal(play(rooms[0],'U'.repeat(20)),'lost')
const level={guards:[guard(600,400,0,300)],goal:{x:160,y:400},blocks:[]}
assert.equal(step(level,{x:160,y:400},0,0,0),'lost')
assert.equal(step(level,{x:800,y:400},0,0,0),undefined)
level.blocks=[[680,350,50,100]]
assert.equal(step(level,{x:160,y:400},0,0,0),'won')
const p={x:663,y:400}
step(level,p,1,0,0)
assert.equal(p.x,663)
assert.equal(sees(beams(level,0)[0],{x:800,y:400},level.blocks),false)
console.log('All five routes, safe starts, loss priority, collision and line of sight passed.')
