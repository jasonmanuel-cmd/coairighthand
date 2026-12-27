const $=s=>document.querySelector(s);
const mail='chaoticallyorganizedai@gmail.com';
function talk(topic='COAI Right Hand'){
 $('.email').href='mailto:'+mail+'?subject='+encodeURIComponent('Question about '+topic);
 $('.address').textContent=mail;$('dialog').showModal()
}
document.querySelectorAll('.contact').forEach(b=>b.onclick=()=>talk());$('.close').onclick=()=>$('dialog').close();

document.querySelectorAll('.ask').forEach(a=>a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&typeof $('dialog').showModal==='function'){e.preventDefault();talk(a.closest('article').querySelector('h3').textContent)}});
const fixes=['Write down exactly where the latest estimate lives.','Document who may change the price or date.','Give the backup approved wording for exceptions.','Name the decision maker and set a review time.'];
function score(){const boxes=[...document.querySelectorAll('input')],n=boxes.filter(x=>x.checked).length;$('output').textContent=n+' / 4';$('.meter').style.setProperty('--progress',n*25+'%');$('#result').textContent=n===4?'All four steps checked. Now repeat with a new case while the owner stays silent.':n===0?'Start with one step. We’ll show you where to improve the handoff.':'Next step — '+fixes[boxes.findIndex(x=>!x.checked)]}
$('#checks').onchange=score;$('#reset').onclick=()=>{document.querySelectorAll('input').forEach(x=>x.checked=false);score()};score();

const menu = $('.menu'), links = $('#links');
function navigation(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}
menu.onclick = () => navigation(!links.classList.contains('open'));
document.addEventListener('click', e => {
  if(!menu.contains(e.target)) navigation(false);
  if(!e.target.closest('.pin, .explain')) explain(-1);
});
const pins = [...document.querySelectorAll('.pin')], panel = $('.explain');
const notes = [
  ['Capture the know-how', 'Walk us through a real job. We turn the steps, records and exceptions into a guide your team can use.'],
  ['Set decision limits', 'Who can change a price or promise a start date? We write down the limits and who approves exceptions.'],
  ['Test the handoff', 'Your backup handles a new case while you stay silent. We fix the steps that still need your input.']
];
let active = -1;
function explain(index) {
  active = index;
  panel.hidden = index < 0;
  pins.forEach((p,i) => p.setAttribute('aria-expanded', String(i===index)));
  if(index >= 0) {
    $('.explain strong').textContent = notes[index][0];
    $('.explain p').textContent = notes[index][1];
  }
}
pins.forEach((p,i) => p.onclick = () => explain(active===i ? -1 : i));
$('.explain button').onclick = () => {pins[active]?.focus(); explain(-1)};
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape' || $('dialog').open) return;
  if(links.classList.contains('open')) {navigation(false);menu.focus()}
  if(active>=0) $('.explain button').click();
});

// Draw in logical coordinates so the dial stays aligned with the artwork.
const stage = $('.stage'), pause = $('.pause'), motion = matchMedia('(prefers-reduced-motion: reduce)');
const dial = $('#orbit').getContext('2d'), field = $('#field').getContext('2d');
let running = !motion.matches, visible = true, frame, last = 0, t = 0, w, h, dx=0, dy=0;
const tau = 2*Math.PI, ice = '#54f7ef', amber = '#ff984c';
const dust = Array.from({length:155},()=> [Math.random(), Math.random(), Math.random()]);
function size(ctx,width,height,logical) {
  const ratio = Math.min(devicePixelRatio,2);
  ctx.canvas.width = width*ratio; ctx.canvas.height = height*ratio;
  const scale = ctx.canvas.width/logical;
  ctx.setTransform(scale,0,0,scale,0,0);
}
function resize() {
  w=stage.clientWidth; h=stage.clientHeight;
  size(field,w,h,w);
  const side = $('.art').clientWidth;
  size(dial,side,side,600);
  paint();
}
function arc(r,start,length,line,color,alpha=1) {
  dial.strokeStyle=color;dial.lineWidth=line;dial.globalAlpha=alpha;
  dial.beginPath();dial.arc(0,0,r,start,start+length);dial.stroke();
}
function beacon(ctx,x,y,r,color) {
  const haze=ctx.createRadialGradient(x,y,0,x,y,r);
  haze.addColorStop(0,'white'); haze.addColorStop(.13,color);
  haze.addColorStop(.32,color+'58'); haze.addColorStop(1,color+'00');
  ctx.fillStyle=haze;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function instrument() {
  dial.clearRect(0,0,600,600);
  dial.save();dial.translate(300,300);
  arc(274,0,tau,1,ice,.18);
  arc(245,0,tau,1,ice,.32);
  arc(207,0,tau,1,ice,.22);
  dial.setLineDash([2,6]);arc(284,t*.028,tau,1.5,ice,.33);dial.setLineDash([]);
  for(let i=0;i<180;i++) {
    const angle=i*tau/180+t*.15;
    const len=i%15===0?13:i%5===0?7:3;
    arc(260-len/2,angle,.004,len,ice,len===13?.95:.48);
  }
  for(let j=0;j<4;j++){
    const start=j*tau/4-.24-t*.2;
    arc(274,start,.48,2,ice,.75);
    arc(270,start,.13,3,ice,.48);
    arc(234,start+t*.42,.7,2,ice,.65);
    arc(230,start+t*.42,.15,4,ice,.42);
    arc(219,start-t*.59,.37,1.5,amber,.84);
    arc(219,start-t*.59+.39,.06,3,amber,.9);
  }
  gyro();
  dial.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){
    const angle = t*(i===1?-.59:.42)+[.46,1.7,3.6][i];
    const r=i===1?219:234;
    dial.globalAlpha=1;
    beacon(dial,r*Math.cos(angle),r*Math.sin(angle),14,i===1?amber:ice);
  }
  if(!renderBrain)for(const [x,y,phase] of [[-55,30,0],[0,60,1.5],[102,21,3],[-114,-77,4.5],[73,-91,6]]) {
    dial.globalAlpha=.55+.42*Math.sin(phase+t*2);
    beacon(dial,x,y,11,amber);
  }
  dial.restore();
}
function paint() {
  field.clearRect(0,0,w,h);
  for(const [x,y,z] of dust){
    field.globalAlpha=(.45+.25*Math.cos(t*z*2+x*20))*(x<.47?.5:1);
    field.fillStyle=z<.8?ice:amber;
    field.fillRect(x*w+dx*z*13,(y*h+h-t*(2+z*6)%h+dy*z*10)%h,z*2+.6,z*2+.6);
  }
  // A topographic mesh flows behind the display.
  const offset=w>850?.76:.84;
  for(let i=0;i<29;i++){
    field.beginPath();
    for(let x=0;x<=w+8;x+=8){
      const u=x/w, a=u*8+t*.29+i*.044;
      const y=h*offset+i*3+Math.sin(a)*33+Math.sin(u*14-t*.21+i*.036)*18
        -Math.pow(u,5)*h*.26 +dy*9;
      field.lineTo(x,y);
    }
    field.strokeStyle=ice;field.globalAlpha=.047+.055*Math.cos(i*.22);field.lineWidth=.85;field.stroke();
  }
  instrument();
  if(renderBrain)renderBrain(brainTime);
}

// Retain the original artwork until the first successful draw and on GPU loss.
const brainCanvas=$('#brain'), artwork=$('.art img');
let renderBrain, brainTime=0, introTurn=false;
function loadBrain(){
  try{
    renderBrain=makeBrain(brainCanvas,artwork);
    if(!renderBrain)return;
    renderBrain(brainTime);
    brainCanvas.classList.add('ready');
    if(!running && !manuallyPaused && !brainTime)introTurn=true;
    sync();
  }catch(error){console.warn('Static brain enabled',error)}
}
brainCanvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  renderBrain=null;
  brainCanvas.classList.remove('ready');
});
brainCanvas.addEventListener('webglcontextrestored',loadBrain);

function tick(now){
  if(now-last>=1000/30-1){
    const dt=Math.min(60,now-last)/1000;
    last=now;
    if(running){
      t+=dt;
      brainTime+=dt*.34;
      paint();
    }else if(introTurn){
      brainTime=Math.min(.72,brainTime+dt*.16);
      if(renderBrain)renderBrain(brainTime);
      if(brainTime>=.72){introTurn=false;return}
    }
  }
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  pause.classList.toggle('still',!running);
  pause.textContent=running?'Pause motion':'Play motion';
  pause.setAttribute('aria-label',pause.textContent);
  if((running || introTurn) && visible && !document.hidden)frame=requestAnimationFrame(tick);
}
let manuallyPaused=false;
try { manuallyPaused=sessionStorage.getItem('rh-motion')==='off'; if(sessionStorage.getItem('rh-motion')) running=sessionStorage.getItem('rh-motion')==='on' } catch {}
pause.onclick=()=>{introTurn=false;running=!running;manuallyPaused=!running;try {sessionStorage.setItem('rh-motion',running?'on':'off')} catch {} sync()};
motion.onchange=e=>{introTurn=false;running=!e.matches;manuallyPaused=false;scheduleDemo();try {sessionStorage.removeItem('rh-motion')} catch {} sync()};
stage.addEventListener('pointermove',e=>{
  if(!running || e.pointerType!=='mouse')return;
  dx=e.clientX/w-.5;dy=(e.clientY-stage.getBoundingClientRect().top)/h-.5;
});

// Project a tilted orbit around the brain. Fade the far side behind the artwork.
function gyro() {
  const turn=t*.39, tilt=.53+.12*Math.cos(t*.51);
  dial.save();
  dial.rotate(turn);
  dial.scale(1,tilt);
  dial.setLineDash([4,7]);
  arc(255,Math.PI,Math.PI,1.7,ice,.17);
  dial.setLineDash([]);
  arc(255,0,Math.PI,1.8,ice,.55);
  const angle=(t*1.23+.35)%tau;
  const front=angle<Math.PI;
  for(let i=0;i<18;i++)arc(255,angle-i*.027,.028,4,ice,(front?.95:.2)*(1-i/18));
  dial.scale(1,1/tilt);
  dial.globalAlpha=front?1:.25;
  beacon(dial,255*Math.cos(angle),255*tilt*Math.sin(angle),front?22:10,ice);
  dial.restore();
}

const tour=$('.tour'), desk=$('.desk'), demoButton=$('#run-demo');
const steps=[...document.querySelectorAll('.chapters button')];
const captions=[
  ['Waiting on the owner','The office sees an opening. Nobody knows who can approve the change.'],
  ['One written rule','The owner confirms the limit. A different crew or price still needs approval.'],
  ['Tuesday confirmed','In the practice run, the office moves the job to Tuesday at 9 am without calling the owner.']
];
const completed=['Signed estimate verified at $2,400.','Tuesday at 9 am is open.','Same crew and price. Office can approve.','Customer confirmed. Calendar updated.'];
const instructions=[...document.querySelectorAll('.sheet .sorted')];
const original=instructions.map(el=>el.lastChild.textContent);
let chapter=0, timer, inView=false, auto=true, finished=false;
function selectChapter(index) {
  chapter=index;
  desk.dataset.step=String(index);
  steps.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  instructions.forEach((el,i)=>el.lastChild.textContent=index===2?completed[i]:original[i]);
  $('.outcome strong').textContent=captions[index][0];
  $('.outcome p').textContent=captions[index][1];
}
function scheduleDemo() {
  clearTimeout(timer);
  tour.classList.toggle('moving',!motion.matches);
  const play=auto && !finished;
  demoButton.textContent=finished?'Replay demo':play?'Pause demo':'Play demo';
  if(!play || !inView || document.hidden)return;
  timer=setTimeout(()=>{
    if(chapter===2)finished=true;
    else selectChapter(chapter+1);
    scheduleDemo();
  },chapter===0?3700:5300);
}
steps.forEach((button,i)=>button.onclick=()=>{
  auto=false;finished=i===2;selectChapter(i);scheduleDemo();
});
demoButton.onclick=()=>{
  auto=!auto || finished;
  if(finished){finished=false;selectChapter(0)}
  scheduleDemo();
};
new IntersectionObserver(([entry])=>{
  inView=entry.intersectionRatio>=.32; scheduleDemo();
},{threshold:[0,.32]}).observe(desk);

document.addEventListener('visibilitychange',()=>{sync();scheduleDemo()});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(stage);
new ResizeObserver(resize).observe(stage);
resize();sync();scheduleDemo();
if(artwork.complete && artwork.naturalWidth)loadBrain();
else artwork.addEventListener('load',loadBrain,{once:true});
