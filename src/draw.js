const $=s=>document.getElementById(s)
const ctx=$('board').getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const ink='#070721'
function title(){
 const c=$('logo').getContext('2d')
 const glyphs={
 M:['1100011','1110111','1111111','1111111','1101011','1100011','1100011','1100011'],
 I:['1111','1111','0110','0110','0110','0110','1111','1111'],
 R:['1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111'],
 O:['0111110','1111111','1100011','1100011','1100011','1100011','1111111','0111110'],
 T:['111111','111111','001100','001100','001100','001100','001100','001100'],
 H:['110011','110011','110011','111111','111111','110011','110011','110011'],
 E:['111111','111111','110000','111110','111110','110000','111111','111111'],
 F:['111111','111111','110000','111110','111110','110000','110000','110000']}
 function word(str,y,size,colors){
  const width=[...str].reduce((n,k)=>n+glyphs[k][0].length+1,-1)*size
  for(const [offset,border,color] of [[10,6,ink],[6,6,ink],[0,6,ink],[7,2,colors[3]],[3,2,colors[2]],[0,0,colors[0]]]){
   let left=(510-width)/2
   for(const ch of str){
    glyphs[ch].forEach((row,j)=>[...row].forEach((v,i)=>{
     if(v==='0')return
     const x=left+i*size,h=y+j*11+offset
     c.fillStyle=border?color:j<4?colors[0]:colors[1]
     c.fillRect(x-border,h-border,size+2*border,11+2*border)
     if(!border && glyphs[ch][j-1]?.[i]!=='1'){c.fillStyle='#fffad6';c.fillRect(x,h,size,3)}
    }))
    left+=(glyphs[ch][0].length+1)*size
   }
  }
 }
 word('MIRROR',7,10,['#fffdf1','#e3ddff','#9994e1','#5941a9'])
 word('THIEF',108,12,['#ffe269','#ffbb31','#e97a28','#97353a'])
 for(const [x,y,s] of [[16,71,3],[490,26,4],[40,148,5],[462,166,4],[64,126,2],[480,137,2]]){
  c.fillStyle='#ffdf65';c.fillRect(x-s,y-4*s,2*s,8*s);c.fillRect(x-3*s,y-s,6*s,2*s);c.fillStyle='#fffad8';c.fillRect(x-s,y-s,s*2,s*2)
 }
}
title()
function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function halo(x,y,r,color){
 const light=ctx.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,color);light.addColorStop(1,'transparent')
 box(x-r,y-r,2*r,2*r,light)
}
function star(x,y,s,col){box(x-s,y-2*s,2*s,4*s,col);box(x-2*s,y-s,4*s,2*s,col)}
function floor(t){
 box(0,0,W,H,ink)
 for(let y=0;y<10;y++)for(let x=0;x<12;x++){
  const l=x*80,u=y*80
  box(l,u,79,79,(x+y)%2?'#252d57':'#303966')
  box(l,u,79,3,'#ffffff0d');box(l,u,3,79,'#ffffff08')
  box(l-5,u-5,10,10,'#64628b')
 }
 for(const x of [0,920]){
  box(x,0,40,800,'#131338')
  for(let y=60;y<800;y+=160){
   box(x,y,40,96,'#383b77');box(x+10,y,6,96,'#686da0')
   box(x,y,40,10,'#c79459');box(x,y+86,40,10,'#736098')
   halo(x+20,y+42,105,'#3766d794')
  }
 }
 for(const y of [0,759]){
  box(0,y,960,41,'#121237');box(0,y+6,960,4,'#6866a0')
  for(let x=10;x<950;x+=80){box(x,y+14,60,19,'#2b2e59');box(x+4,y+18,52,11,'#1b2049')}
 }
 box(0,40,960,33,'#171837')
 for(let x=80;x<960;x+=160){
  box(x-35,5,70,60,ink);box(x-29,10,58,51,'#3767bd')
  box(x-29,10,58,17,'#77bfff');box(x-3,8,6,55,ink);box(x-30,30,60,6,ink)
  halo(x,43,100,'#4c82ff55')
 }
 for(let y=82;y<755;y+=21)box(479,y,3,11,'#cbb3ff66')
 for(const x of [48,912])for(const y of [80,752]){
  halo(x,y,77,'#fc9e364f');star(x,y,5,'#ffcd64')
 }
}
function pillar([x,y,w,h]){
 box(x+7,y+11,w,h,'#08092299');box(x,y,w,h,ink)
 box(x+7,y+6,w-14,h-12,'#65639a')
 for(let i=x+13;i<x+w-12;i+=16){box(i,y+9,8,h-18,'#383e70');box(i-4,y+9,4,h-18,'#8688be')}
 for(let u of [y,y+h-24]){
  box(x,u,w,24,'#232248');box(x+3,u+3,w-6,14,'#817bb1');box(x+3,u+3,w-6,4,'#bab6db');box(x+3,u+16,w-6,4,'#cf9651')
 }
 star(x+w/2,y+h/2,7,'#352b63');star(x+w/2,y+h/2,4,'#ffd472')
}
function painting({x,y},t,id){
 halo(x,y,116+8*Math.sin(t*4),'#ffad29ab')
 for(const [i,col] of [ink,'#ad561f','#ffe277','#d98c37','#4e2734',['#738de5','#b8576e','#2e907e','#6749a5','#ea7d36'][id]].entries())
  box(x-49+i*3,y-42+i*3,98-i*6,84-i*6,col)
 box(x+8,y-20,12,12,'#fff695')
 for(let j=0;j<8;j++){
  box(x-13-j*3,y-13+j*5,6+j*6,5,j<3?'#f8e8eb':'#404178')
  box(x+13-j*3,y-5+j*4,4+j*5,4,'#212958')
 }
 box(x-34,y+20,68,7,'#4262ad')
 for(let i=0;i<5;i++)star(x+58*Math.cos(1.26*i+t),y+53*Math.sin(1.26*i+t),3,'#fff59f')
}
const thief=[
 '   #######    ','  #bbbbbbb#   ',' #bdddddddd#  ','#dd#bbbbbbbb# ','###bbbbbbbbbb#','  #dcdcdcdcdc#','  ##dddddddd# ','  #skwwkkwwk# ','  #sskwkkwks# ','   #rrrrrrr#  ',' rr#rraaaa#   ','r  #bbdddbb#  ','  #dddbbbddd# ','  ###gdddg### ','    #dd#dd#   ']
const cop=[
 '   ########   ','  #bbbbbbbb#  ',' #bbbbggbbbb# ','  #dddggddd#  ','  ########### ','  #sssssssss# ','  #sskksskk#  ','  #ssssssss#  ','   ##ssss##   ','  #bbbwdbbb#  ',' #bbbbwdggbb# ',' #dbbbwdbbdd# ',' #ss#dddd#ss# ','  ##ddggdd##  ','    #dd#dd#   ']
function person(x,y,type,t,dir=1,walk=false){
 const ghost=type===1,guard=type===2
 if(ghost)halo(x,y,67,'#b343ffb0')
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1)
 box(-23,29,46,7,'#09091f99')
 const phase=walk?Math.round(Math.sin(t*17)*4):0
 ctx.translate(-28,-37-Math.abs(phase))
 const colors=ghost?{'#':'#b365ff',b:'#401477',d:'#17073e',s:'#120629',w:'#fff5ff',k:'#17072a',r:'#8d2eff',a:'#6023bf',c:'#361364',g:'#a051ff'}:
 {'#':ink,b:guard?'#3076e2':'#464878',d:guard?'#16366e':'#202141',s:'#ffbc90',w:'#fff',k:ink,r:'#ff2444',a:'#b30835',c:'#515182',g:'#ffcd44'}
 ;(guard?cop:thief).forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')box(i*4,j*4,4,4,colors[v])}))
 for(let i=0;i<2;i++){let u=59+(i?phase:-phase);box(15+i*17,u,13,11,colors['#']);box(18+i*17,u,8,7,colors.d)}
 ctx.restore()
}
function lamp(g,level,bad){
 const half=g.fov*rad/2
 ctx.beginPath();ctx.moveTo(g.x,g.y)
 for(let i=0;i<=240;i++){
  const a=g.a-half+i*half/120,dx=Math.cos(a),dy=Math.sin(a),r=reach(g,dx,dy,level.blocks)
  ctx.lineTo(g.x+dx*r,g.y+dy*r)
 }
 ctx.closePath()
 const grad=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,g.range)
 grad.addColorStop(0,bad?'#ff2121':'#fff7ad');grad.addColorStop(1,bad?'#ff123580':'#ffc22f48')
 ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=bad?'red':'#ffda69aa';ctx.lineWidth=2;ctx.stroke()
}
function render(level,p,time,state,age,id,face,moving,trail){
 const t=reduced?0:time, sx=W-p.x,fail=state==='lost',win=state==='won'
 ctx.save()
 if(fail&&!reduced&&age>.25){
  const k=Math.min(1,(age-.25)*5)
  ctx.translate(-sx*k*.16+Math.sin(age*120)*(1-k)*9,-p.y*k*.16);ctx.scale(1+k*.16,1+k*.16)
 }
 floor(t)
 const guards=beams(level,time)
 for(const g of guards)lamp(g,level,fail&&sees(g,{x:sx,y:p.y},level.blocks))
 level.blocks.forEach(pillar)
 if(!win)painting(level.goal,t,id)
 for(const g of guards){
  person(g.x,g.y,2,t,Math.sign(Math.cos(g.a))||1)
  const x=g.x+30*Math.cos(g.a),y=g.y+30*Math.sin(g.a)
  halo(x,y,36,'#ffe765ce');box(x-6,y-6,12,12,'#fffaab')
 }
 if(!reduced)trail.forEach(([x,y],i)=>box(x,y,3+i/4,3+i/4,'#c580ff88'))
 person(p.x,p.y-(win&&!reduced?Math.abs(Math.sin(age*9))*22:0),0,t,face,moving)
 ctx.globalAlpha=Math.abs(sx-p.x)<40?.55:.9;person(sx,p.y,1,t,-face,moving);ctx.globalAlpha=1
 if(fail){ctx.strokeStyle='#ff435d';ctx.lineWidth=5;ctx.beginPath();ctx.arc(sx,p.y,49,0,7);ctx.stroke()}
 if(win&&!reduced)for(let i=0;i<36;i++){
  const r=age*(120+i*5)
  star(p.x+Math.sin(i*4)*r,p.y+Math.cos(i*4)*r+age*age*120,3,'#ffdc67')
 }
 ctx.restore()
}
