const icons={
 play:'M2 1h2v1h2v1h2v1h2v1h2v1h2v1h2v2h-2v1h-2v1h-2v1H8v1H6v1H4v1H2z',
 grid:'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z',
 help:'M4 1h8v2h2v5h-3v2H9v1H6V8h3V6h2V4H5v2H2V3h2zM6 13h3v3H6z',
 sound:'M1 6h3V5h1V4h1V3h1V2h1v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h2v6h-2zM12 2h2v2h-2zM14 4h2v8h-2zM12 12h2v2h-2z',
 mute:'M1 6h3V5h1V4h1V3h1V2h1v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h2v2h-2zM14 5h2v2h-2zM12 7h2v2h-2zM10 9h2v2h-2zM14 9h2v2h-2z',
 pause:'M3 2h4v12H3zM10 2h4v12h-4z',
 restart:'M1 1h2v3h2V2h7v2h2v2h1v6h-2v2h-2v1H5v-2H3v-2h3v1h5v-2h1V6h-2V5H6v2h2v2H1z'
}
function icon(k){return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))

const SAVE_KEY='mirror_thief_v1'
let data={best:[],sound:true,attempts:[],elapsed:[]}
let bridge=null,platformAudioEnabled=true,platformPaused=false,isTouchDevice=false,gameLang='en',pendingAdAction=null

function sendMsg(msg,params){
 try{
  if(bridge&&bridge.platform&&typeof bridge.platform.sendMessage==='function'){
   if(params!==undefined)bridge.platform.sendMessage(msg,params)
   else bridge.platform.sendMessage(msg)
  }
 }catch(_e){}
}
function save(){
 try{
  if(bridge&&bridge.storage&&typeof bridge.storage.set==='function'){
   bridge.storage.set([SAVE_KEY],[JSON.stringify(data)]).catch(()=>{})
  }
 }catch(_e){}
}
function showInterstitialThen(placement,fn){
 const ad=bridge&&bridge.advertisement
 if(!ad||!ad.isInterstitialSupported||typeof ad.showInterstitial!=='function'){fn();return}
 pendingAdAction=fn
 try{ad.showInterstitial(placement)}catch(_e){pendingAdAction=null;fn()}
}

let ac
function audioAllowed(){return data.sound&&platformAudioEnabled&&!platformPaused}
function syncAudio(){
 if(!ac)return
 if(audioAllowed()){if(ac.state==='suspended')ac.resume().catch(()=>{})}
 else{if(ac.state==='running')ac.suspend().catch(()=>{})}
}
function startAudio(){
 if(!audioAllowed()||!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
function tone(f,d,v=.04,type='sine',delay=0){
 if(!ac||!audioAllowed())return
 const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime+delay
 o.frequency.value=f;o.type=type;o.connect(g);g.connect(ac.destination)
 g.gain.setValueAtTime(v,now);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.start(now);o.stop(now+d)
}
function soundIcon(){
 const on=data.sound&&platformAudioEnabled
 $('audio').innerHTML=icon(on?'sound':'mute')
 $('audio').setAttribute('aria-pressed',on)
}
$('audio').onclick=()=>{data.sound=!data.sound;save();soundIcon();if(audioAllowed()){startAudio();tone(660,.2)}else syncAudio()}

let id=0,p,time=0,state='home',age=0,face=1,trail=[],moving=false,attempt=1,keys=new Set(),joy=null,frame=0
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const total=a=>a.reduce((s,v)=>s+(v||0),0)
function resetInput(){keys.clear();joy=null;$('stick').hidden=true;moving=false}
function dismiss(){$('overlay').hidden=true;$('panel').replaceChildren();resetInput()}
function dialog(title,html,buttons){
 dismiss();$('overlay').hidden=false
 $('panel').innerHTML='<h1>'+title+'</h1>'+html
 for(const [label,fn,cls] of buttons){
  const btn=document.createElement('button');btn.innerHTML=label;btn.onclick=fn;btn.disabled=!fn;btn.className=cls||'';$('panel').append(btn)
 }
 const first=$('panel').querySelector('button:enabled')
 if(first)first.focus({preventScroll:true})
}
function home(){
 dismiss();state='home';$('home').hidden=false;$('game').hidden=true;$('tools').hidden=false
}
function levels(){
 dialog('Select a room','',[
 ...rooms.map((r,i)=>['0'+(i+1)+'\u3000'+r.name+'<span>'+(data.best[i]?data.best[i].toFixed(1)+'s':i&&!data.best[i-1]?'Locked':'\u25b6')+'</span>',!i||data.best[i-1]?()=>start(i):null,'room']),
 ['Back',home]])
}
$('levels').onclick=levels
$('play').onclick=()=>start(Math.max(0,rooms.findIndex((_,i)=>!data.best[i])))
$('help').onclick=()=>{
 const controls=isTouchDevice
  ?'<p>Drag anywhere on the screen to move. Reach the golden painting.</p><p>Your shadow mirrors left and right. Guards see <b>only your shadow</b>. Keep its center out of the light.</p><p>Pillars stop you and the beams. Your shadow slips through them.</p>'
  :'<p>Use <b>WASD</b>, the <b>arrow keys</b> or drag anywhere to move. Reach the golden painting.</p><p>Your shadow mirrors left and right. Guards see <b>only your shadow</b>. Keep its center out of the light.</p><p>Pillars stop you and the beams. Your shadow slips through them.</p><p>R restarts &middot; P pauses</p>'
 dialog('How to play',controls,[['Got it',home,'gold']])
}
function start(index,retryFlag=false){
 startAudio();dismiss();id=index;state='play';p={...rooms[id].spawn};time=age=frame=0;face=p.x>480?-1:1;trail=[]
 attempt=retryFlag?attempt+1:1
 $('home').hidden=$('tools').hidden=true;$('game').hidden=false
 $('name').textContent='0'+(id+1)+' / 05 \u00b7 '+rooms[id].name
 $('hint').textContent=rooms[id].hint
 $('timer').textContent='00:00'
 render(rooms[id],p,0,state,0,id,face,false,trail)
 sendMsg('level_started',{world:'museum',level:String(id+1)})
}
function retry(){start(id,true)}
$('restart').onclick=()=>showInterstitialThen('game_over',retry)
function resume(){dismiss();state='play';startAudio();sendMsg('level_resumed')}
function pause(){
 if(state!=='play')return
 state='pause'
 dialog('Paused','',[['Resume',resume,'gold'],['Restart',()=>showInterstitialThen('game_over',retry)],['Sound '+(data.sound?'on':'off'),()=>{$('audio').click();state='play';pause()}],['Main menu',()=>showInterstitialThen('game_over',home)]])
 sendMsg('level_paused')
}
$('pause').onclick=pause
function results(){
 if(state==='lost'){
  dialog('Shadow caught!','<p>You were safe. Your shadow wasn\u2019t.</p><p>Attempt '+attempt+' \u00b7 '+fmt(time)+'</p>',[['Retry',()=>showInterstitialThen('game_over',retry),'gold'],['Main menu',()=>showInterstitialThen('game_over',home)]])
 }else{
  const last=id===4
  const summary=last?'<p>All five paintings stolen!<br>Latest clears \u00b7 '+total(data.elapsed).toFixed(1)+'s \u00b7 '+total(data.attempts)+' attempts</p>':''
  dialog(last?'Museum cleared!':'Masterpiece stolen!','<p>'+rooms[id].name+' \u00b7 '+time.toFixed(1)+'s<br>Attempts '+attempt+' \u00b7 Best '+data.best[id].toFixed(1)+'s</p>'+summary,
  [[last?'Play again':'Next level',()=>showInterstitialThen('level_completed',()=>start((id+1)%5)),'gold'],['Replay room',()=>showInterstitialThen('level_completed',()=>start(id))],['Main menu',()=>showInterstitialThen('level_completed',home)]])
 }
}
function finish(result){
 state=result;age=0;resetInput()
 if(result==='lost'){
  tone(494,.34,.06,'square');tone(330,.4,.06,'square',.22)
  $('hint').textContent=isTouchDevice?'Shadow caught! Tap to retry.':'Shadow caught! Tap or press R to retry.'
  sendMsg('level_failed',{world:'museum',level:String(id+1)})
 }else{
  data.best[id]=Math.min(time,data.best[id]||Infinity);data.elapsed[id]=time;data.attempts[id]=attempt;save()
  ;[523,659,784,1047].forEach((f,i)=>tone(f,.45,.06,'triangle',i*.105))
  $('hint').textContent='Masterpiece stolen!'
  sendMsg('level_completed',{world:'museum',level:String(id+1)})
 }
}
// Keyboard controls (NO Esc key per Playgama requirement 1.5.2; use P to pause!)
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='KeyP'){
  if(state==='pause')resume()
  else if(state==='play')pause()
  return
 }
 if(state==='home'||state==='pause')return
 if(e.code==='KeyR'){retry();return}
 if(state==='play'&&/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();keys.add(e.code)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{platformPaused=true;syncAudio();if(state==='play')pause()})
window.addEventListener('focus',()=>{platformPaused=false;syncAudio()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){platformPaused=true;syncAudio();if(state==='play')pause()}
 else{platformPaused=false;syncAudio()}
})
$('game').addEventListener('contextmenu',e=>e.preventDefault())
$('game').onpointerdown=e=>{
 if(e.target.closest('button'))return
 if(state==='lost'){showInterstitialThen('game_over',retry);return}
 if(state!=='play'||joy)return
 joy={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,dy:0}
 try{$('game').setPointerCapture(e.pointerId)}catch(_e){}
 Object.assign($('stick').style,{left:joy.x-54+'px',top:joy.y-54+'px'})
 $('stick').hidden=false;$('stick').firstChild.style.transform='none'
}
$('game').onpointermove=e=>{
 if(!joy||joy.id!==e.pointerId)return
 const dx=e.clientX-joy.x,dy=e.clientY-joy.y,r=Math.hypot(dx,dy),scale=Math.max(36,r)
 joy.dx=r<6?0:dx/scale;joy.dy=r<6?0:dy/scale
 $('stick').firstChild.style.transform='translate('+joy.dx*34+'px,'+joy.dy*34+'px)'
}
$('game').onlostpointercapture=e=>{if(joy?.id===e.pointerId)resetInput()}

function tick(){
 if(platformPaused)return
 if(state!=='play'){
  if(state==='won'||state==='lost'){
   age+=1/60
   if(age>=.8&&$('overlay').hidden)results()
  }
  return
 }
 time=++frame/60
 const down=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b))
 const dx=joy?joy.dx:down('D','Right')-down('A','Left'),dy=joy?joy.dy:down('S','Down')-down('W','Up')
 if(dx)face=Math.sign(dx)
 moving=!!(dx||dy)
 if(frame%3===0){
  if(moving)trail.push([W-p.x+Math.random()*24-12,p.y+Math.random()*26-10])
  if(trail.length>10||!moving)trail.shift()
 }
 if(moving&&frame%16===0)tone(110,.08,.022,'triangle')
 if(frame%24===1)tone([110,165,220,164,98,147,196,247,110,165,262,220,82,123,165,196][Math.floor(frame/24)%16],.68,.032,'triangle')
 const result=step(rooms[id],p,dx,dy,time)
 if(frame%60===0)$('timer').textContent=fmt(time)
 if(id===0&&frame===150)$('hint').textContent='Only your shadow can be caught. Reach the golden painting!'
 if(result)finish(result)
}

let last=performance.now(),acc=0
function loop(now){
 acc+=Math.min(.1,(now-last)/1000);last=now
 while(acc>=1/60){tick();acc-=1/60}
 if(state==='play'||((state==='lost'||state==='won')&&age<.86))render(rooms[id],p,time,state,age,id,face,moving,trail)
 requestAnimationFrame(loop)
}

window.bootMirrorThief=function(setProgress){
 bridge=window.bridge||null
 gameLang=(bridge&&bridge.platform&&bridge.platform.language)?String(bridge.platform.language).slice(0,2):'en'
 const dev=(bridge&&bridge.device&&bridge.device.type)?String(bridge.device.type).toLowerCase():'desktop'
 isTouchDevice=dev==='mobile'||dev==='tablet'
 platformAudioEnabled=(bridge&&bridge.platform&&typeof bridge.platform.isAudioEnabled==='boolean')?bridge.platform.isAudioEnabled:true
 document.body.dataset.device=isTouchDevice?'touch':'desktop'

 if(bridge&&bridge.platform&&bridge.EVENT_NAME){
  const ev=bridge.EVENT_NAME
  if(ev.PAUSE_STATE_CHANGED){
   bridge.platform.on(ev.PAUSE_STATE_CHANGED,isPaused=>{
    platformPaused=!!isPaused
    if(platformPaused)resetInput()
    syncAudio()
   })
  }
  if(ev.AUDIO_STATE_CHANGED){
   bridge.platform.on(ev.AUDIO_STATE_CHANGED,isEnabled=>{
    platformAudioEnabled=!!isEnabled
    syncAudio();soundIcon()
   })
  }
 }
 if(bridge&&bridge.advertisement&&bridge.EVENT_NAME){
  const ev=bridge.EVENT_NAME
  if(bridge.advertisement.interstitialState==='opened'){
   platformPaused=true;syncAudio()
  }
  if(ev.INTERSTITIAL_STATE_CHANGED){
   bridge.advertisement.on(ev.INTERSTITIAL_STATE_CHANGED,st=>{
    if(st==='opened'){platformPaused=true;syncAudio()}
    else if(st==='closed'||st==='failed'){
     platformPaused=false;syncAudio()
     const act=pendingAdAction;pendingAdAction=null
     if(act)act()
    }
   })
  }
 }

 const loadSave=(bridge&&bridge.storage&&typeof bridge.storage.get==='function')
  ?bridge.storage.get([SAVE_KEY]).catch(()=>null)
  :Promise.resolve(null)

 return loadSave.then(res=>{
  const raw=Array.isArray(res)?res[0]:null
  if(typeof raw==='string'){
   try{Object.assign(data,JSON.parse(raw))}catch(_e){}
  }
  soundIcon()
  $('home').hidden=false
  $('tools').hidden=false
  if(setProgress)setProgress(100)
  sendMsg('game_ready')
  last=performance.now()
  requestAnimationFrame(loop)
 })
}
