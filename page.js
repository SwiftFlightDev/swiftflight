// The page is an approach to runway 10 of St. Maarten. One meter is --m; along 0 is where the pavement begins.
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const flight=$('.flight'),stage=$('.stage'),body=$('.body'),shadow=$('.shadow'),landing=$('.landing'),board=$('.board');
const calm=matchMedia('(prefers-reduced-motion:reduce)'),slope=Math.tan(3*Math.PI/180);
let plane=planes[0],m=8,c=0,mid=0,tall=800,touch=250,last=null,trail=[],isDown=false,isPhone=false;

function measure(){
  const w=document.documentElement.clientWidth; isPhone=matchMedia('(max-width:52rem) and (orientation:portrait),(max-width:36rem)').matches; tall=stage.clientHeight;
  m=flight.querySelector('.ground').clientWidth/200; c=w*(isPhone?.5:.7);
  const size=plane.length*m; mid=isPhone?Math.max(tall-Math.max(size,30*m)*.5-tall*.03,Math.min($('.open p').offsetTop+$('.open').offsetTop+$('.open p').offsetHeight+12+size*.5,tall)):Math.max(tall*.53,size*.5+20);
  // The wheels touch when the board comes into view.
  touch=Math.max(130,(landing.offsetTop+landing.offsetParent.offsetTop)/m-400+(isPhone?20:12));
  for(const e of[body,shadow]){e.style.width=plane.w/plane.scale*m+'px';e.style.height=plane.h/plane.scale*m+'px'}
  all('.mark').forEach((e,i)=>{e.style.left=c+(i?1:-1)*plane.halfTrack*m+'px';e.style.top=(400+touch)*m+'px'});
  all('.smoke').forEach((e,i)=>{e.style.left=c+(i?1:-1)*plane.halfTrack*m+'px';e.style.top=(400+touch)*m+'px'});
  draw();
}
const wheelsAt=()=>mid-plane.length*m/2+plane.wheels*plane.length*m;
const along=()=>(scrollY-flight.offsetTop+wheelsAt())/m-400;
const ease=(a,b,x)=>{const t=Math.min(Math.max((x-a)/(b-a),0),1);return t*t*(3-2*t)};

function draw(){
  const at=along(),up=Math.max(touch-at,0)*slope,dusk=ease(380,760,at),x=c-plane.span*m/2,y=mid-plane.length*m/2;
  body.style.transform=`translate(${x}px,${y}px)`;
  body.style.filter=dusk>0?`brightness(${1-.5*dusk}) saturate(${1-.2*dusk})`:'';
  // The sun of half past three: a shadow falls 1.35 m ahead and 0.17 m aside for each meter of height.
  const h=up+plane.span*.07;
  shadow.style.transform=`translate(${x-.17*h*m}px,${y+1.35*h*m*(1+dusk)}px)`;
  shadow.style.opacity=.5*(1-dusk*.8);
  shadow.style.filter=`brightness(0) blur(${Math.min(up*.05,1.5)+.4}px)`;
}

function say(rate){
  // Limits: 180 ft/min is what the job allows, from 600 on the game calls it a hard landing.
  const kind=rate<=180?'good':rate<600?'firm':'hard';
  board.classList.remove('good','firm','hard');board.classList.add(kind);
  $('.rate').innerHTML=`${rate>4000?'4000+':rate}<small>feet per minute</small>`;
  $('.verdict').textContent=kind=='good'?'All forty vases are whole.':kind=='firm'?'Too hard for old glass. 180 was the limit.':'The vases are gone, and that was a hard landing. Scroll slower next time.';
  $('.again').hidden=false;
}
function land(speed){
  const rate=Math.max(Math.round(speed*slope*.25/.00508),1);
  isDown=true;flight.classList.add('landed');say(rate);
  if(calm.matches)return;
  all('.smoke').forEach(e=>e.animate([{opacity:0,transform:'scale(.15)'},{opacity:.95,transform:'scale(.6)',offset:.15},{opacity:0,transform:'scale(1.7) translateY(-18%)'}],{duration:1900,easing:'ease-out'}));
  if(rate>=600)stage.animate([0,7,-6,4,-3,0].map(d=>({transform:`translateY(${d}px)`})),{duration:380});
}
let waits=false;
function step(){
  waits=false;const now=performance.now(),at=along();
  trail=trail.filter(p=>now-p.t<260);
  if(last!==null&&last<touch&&at>=touch&&!isDown){
    const first=trail[0];
    land(first?Math.max(at-first.at,0)/Math.max((now-first.t)/1000,.016):at-last);
  }
  // Back in the air: the next landing counts again.
  if(isDown&&at<touch-60){isDown=false;flight.classList.remove('landed')}
  trail.push({t:now,at});last=at;draw();
}
addEventListener('scroll',()=>{if(!waits){waits=true;requestAnimationFrame(step)}},{passive:true});

const buttons=all('.hangar button');
function choose(i,isFirst){
  plane=planes[i];body.src=shadow.src='img/'+plane.file;
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k==i));
  $('.size').textContent=`${plane.name}: ${Math.round(plane.span/1.02)} m from wing tip to wing tip.`;
  measure();last=along();
  if(!isFirst&&!calm.matches)body.animate([{opacity:.2},{opacity:1}],{duration:220});
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
$('.again').addEventListener('click',()=>{$('.glass h2').focus({preventScroll:true});$('.glass').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'center'})});

const cans=all('.cans button'),show=$('.show');
cans.forEach(b=>b.addEventListener('click',()=>{
  cans.forEach(o=>o.setAttribute('aria-pressed',o==b));
  $('.motto').innerHTML=`<b>${b.dataset.airline}</b>${b.dataset.motto}`;
  const next=new Image();next.alt=`The same airplane in the colors of ${b.dataset.airline}, ${b.textContent.trim()}`;
  next.onload=()=>{if(b.getAttribute('aria-pressed')!='true')return;next.className='new';show.append(next);
    const clear=()=>{while(show.firstChild!==next&&next.isConnected)show.firstChild.remove()};calm.matches?clear():next.addEventListener('animationend',clear)};
  next.src=`img/paint-${b.dataset.id}.jpg`;
}));

new ResizeObserver(measure).observe(document.body);
choose(0,true);document.fonts?.ready.then(measure);addEventListener('load',measure);
