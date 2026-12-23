const W=960,H=800,rad=Math.PI/180
function guard(x,y,angle,range,sweep=0,period=5,fov=55){
  return {x,y,angle,range,sweep,period,fov}
}
function room(name,x,y,tx,ty,guards,blocks,hint){
  return {name,spawn:{x,y},goal:{x:tx,y:ty},guards,blocks,hint}
}
const rooms=[
 room('The First Heist',160,650,160,140,[guard(640,400,0,300)],[],
 'Move sideways. Your shadow goes the other way.'),
 room('Moving Eyes',800,680,800,140,[guard(370,405,180,330,54,7)],[[435,258,90,284]],
 'Watch the sweep. Move when the beam turns away.'),
 room('Behind the Statues',180,680,180,130,[guard(570,400,0,450,21,7,32)],
 [[700,300,86,122],[310,260,84,280],[400,525,90,105]],
 'Stone blocks light. Your shadow can pass through it.'),
 room('Double Trouble',158,680,797,130,[guard(260,330,10,530,44,6),guard(700,485,190,504,45,5)],
 [[415,160,105,142],[407,468,108,156],[150,440,78,100]],
 'Watch both beams and wait in cover.'),
 room('The Golden Masterpiece',480,700,480,117,[guard(175,530,-20,330,42,6),guard(795,300,162,550,48,5),guard(405,270,60,400,44,7,48)],
 [[306,435,84,155],[571,435,84,155],[255,206,84,125],[620,206,84,125],[432,330,96,94]],
 'Slip between pillars and time the final crossing.')
]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function beams(level,t){
 return level.guards.map(g=>({...g,a:rad*(g.angle+g.sweep*Math.sin(2*Math.PI*t/g.period))}))
}
// Slab intersection gives the same nearest obstruction for drawing and detection.
function reach(g,dx,dy,blocks){
 let end=g.range
 for(const [x,y,w,h] of blocks){
  const l=(x-g.x)/(dx||1e-12),r=(x+w-g.x)/(dx||1e-12)
  const u=(y-g.y)/(dy||1e-12),b=(y+h-g.y)/(dy||1e-12)
  const near=Math.max(0,Math.min(l,r),Math.min(u,b))
  if(near<=Math.min(Math.max(l,r),Math.max(u,b))) end=Math.min(end,near)
 }
 return end
}
function sees(g,s,blocks){
 const x=s.x-g.x,y=s.y-g.y,d=Math.hypot(x,y)
 return d===0 || (x*Math.cos(g.a)+y*Math.sin(g.a)>=d*Math.cos(g.fov*rad/2) && d<=reach(g,x/d,y/d,blocks))
}
function step(level,p,dx,dy,t){
 const speed=3/Math.max(1,Math.hypot(dx,dy))
 function clear(x,y){
  return !level.blocks.some(([l,u,w,h])=>x>l-17&&x<l+w+17&&y>u-17&&y<u+h+17)
 }
 const x=clamp(p.x+speed*dx,61,899),y=clamp(p.y+speed*dy,100,735)
 if(clear(x,p.y)) p.x=x
 if(clear(p.x,y)) p.y=y
 if(beams(level,t).some(g=>sees(g,{x:W-p.x,y:p.y},level.blocks))) return 'lost'
 if(Math.hypot(p.x-level.goal.x,p.y-level.goal.y)<44) return 'won'
}
