const song=new Audio('city-groove.mp3')
song.loop=true
song.preload='auto'
song.volume=.38
const controls=[...document.querySelectorAll('.musicSwitch')]
let enabled=true,playingGame=false,paused=false
try{enabled=localStorage.getItem('city-music')!=='off'}catch{}
function draw(){
 for(const button of controls){
  button.setAttribute('aria-pressed',String(enabled))
  button.title=enabled?'Mute music':'Play music'
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V6l11-3v12M9 10l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>'+(enabled?'':'<path d="M3 3l18 18" stroke-width="3"/>')+'</svg><span>Music '+(enabled?'on':'off')+'</span>'
 }
}
function sync(){
 if(!enabled||!playingGame||document.hidden||paused){song.pause();return}
 if(song.paused)song.play().catch(e=>{
  if(e.name==='AbortError'||document.hidden||paused||!playingGame)return
  enabled=false;draw()
 })
}
export function soundtrack(inGame,mode=''){
 playingGame=inGame
 paused=mode==='pause'||mode==='confirm'||mode==='setup'
 song.volume=mode&&mode!=='win' ? .23 : .38
 sync()
}
for(const button of controls)button.onclick=()=>{
 enabled=!enabled
 try{localStorage.setItem('city-music',enabled?'on':'off')}catch{}
 draw();sync()
}
document.addEventListener('visibilitychange',sync)
draw()
