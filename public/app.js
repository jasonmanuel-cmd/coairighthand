const $=s=>document.querySelector(s);
const mail='chaoticallyorganizedai@gmail.com';
function talk(topic='Spare Key by COAI'){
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
let running=!motion.matches;
function sync(){stage.classList.toggle('stopped',!running);pause.textContent=running?'Pause motion':'Play motion';pause.setAttribute('aria-label',pause.textContent)}
pause.onclick=()=>{running=!running;sync()};
motion.onchange=()=>{running=!motion.matches;auto=running;sync();scheduleDemo()};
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
let chapter=0, timer, inView=false, auto=!motion.matches, finished=false;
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

sync();scheduleDemo();