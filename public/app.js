const $=s=>document.querySelector(s);
const mail='chaoticallyorganizedai@gmail.com';
function talk(topic='COAI Right Hand'){
 $('.email').href='mailto:'+mail+'?subject='+encodeURIComponent('Question about '+topic);
 $('.address').textContent=mail;$('dialog').showModal()
}
document.querySelectorAll('.contact').forEach(b=>b.onclick=()=>talk());$('.close').onclick=()=>$('dialog').close();

document.querySelectorAll('.ask').forEach(a=>a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&typeof $('dialog').showModal==='function'){e.preventDefault();talk(a.closest('article').querySelector('h3').textContent)}});
const fixes=['Write down exactly where the latest estimate lives.','Document who may change the price or date.','Give the backup approved wording for exceptions.','Name the decision maker and set a review time.'];
function score(){const boxes=[...document.querySelectorAll('input')],n=boxes.filter(x=>x.checked).length;$('output').textContent=n+' / 4';$('#result').textContent=n===4?'All four steps checked. Now repeat with a new case while the owner stays silent.':n===0?'Start with one step. We’ll show you where to improve the handoff.':'Next step — '+fixes[boxes.findIndex(x=>!x.checked)]}
$('#checks').onchange=score;$('#reset').onclick=()=>{document.querySelectorAll('input').forEach(x=>x.checked=false);score()};score();
const c=$('canvas'),g=c.getContext('2d'),pause=$('.pause');c.width=c.height=1080;g.scale(3,3);g.globalCompositeOperation='lighter';
const routes=['M60 146 L99 146 L118 126 Q172 63 217 128 Q246 180 187 191','M97 97 L127 96 L146 78 Q233 47 250 143','M308 164 L269 164 L235 199 Q184 247 142 199','M73 184 L95 184 L126 215 Q178 266 261 212 L279 195 L310 195'];
const tracks=routes.map(d=>{let p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);return p});
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,frame,time=0,last=0,visible=true;
function draw(now){time+=Math.min(50,now-last);last=now;g.clearRect(0,0,360,360);
 tracks.forEach((p,j)=>{const f=(time/5800+j*.27)%1;if(f>.7)return;let {x,y}=p.getPointAtLength(p.getTotalLength()*f/.7);let light=g.createRadialGradient(x,y,0,x,y,10);light.addColorStop(0,'white');light.addColorStop(.16,j%2?'#ffaa50aa':'#31fffaaa');light.addColorStop(1,'transparent');g.fillStyle=light;g.globalAlpha=Math.sin(f/.7*Math.PI);g.fillRect(x-10,y-10,20,20)});
 frame=requestAnimationFrame(draw)}
function run(){cancelAnimationFrame(frame);pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-label',playing?'Pause animation':'Play animation');if(playing&&visible)frame=requestAnimationFrame(draw)}
pause.onclick=()=>{playing=!playing;run()};new IntersectionObserver(e=>{visible=e[0].isIntersecting;run()}).observe(c);run()
