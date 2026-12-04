/* Shared helpers: Volt the mascot, sounds, confetti, 7-segment display */
const $=s=>document.querySelector(s);
const Snd=(()=>{
  let ctx=null,muted=localStorage.getItem("cldd_mute")==="1";
  const c=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext)());
  function tone(f,d=.12,type="square",v=.05,delay=0){
    if(muted)return;try{const x=c(),o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.value=f;
      g.gain.setValueAtTime(v,x.currentTime+delay);g.gain.exponentialRampToValueAtTime(.0001,x.currentTime+delay+d);
      o.connect(g);g.connect(x.destination);o.start(x.currentTime+delay);o.stop(x.currentTime+delay+d+.02)}catch(e){}
  }
  return{click:()=>tone(520,.05,"square",.04),tick:()=>tone(300,.05,"square",.06),
    ding:()=>{tone(660,.12,"triangle",.07);tone(990,.25,"triangle",.07,.1)},
    buzz:()=>tone(130,.25,"sawtooth",.06),
    win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,"triangle",.07,i*.1)),
    toggle:()=>{muted=!muted;localStorage.setItem("cldd_mute",muted?"1":"0");return muted},isMuted:()=>muted};
})();

const Volt=(()=>{
  let el,bub,timer;
  function init(){
    if(el)return;
    el=document.createElement("div");el.id="volt";el.innerHTML=`<div class="vt"><i></i><span>VOLT.exe &middot; assistant</span></div><div class="bubble hide"></div>`;document.body.appendChild(el);bub=el.querySelector(".bubble");
    const m=document.createElement("button");m.id="mute";m.className="sm";m.textContent=Snd.isMuted()?"sound: off":"sound: on";
    m.onclick=()=>{m.textContent=Snd.toggle()?"sound: off":"sound: on"};document.body.appendChild(m);
  }
  function say(html,mood="neutral",ttl=15000){
    init();clearTimeout(timer);
    el.className="m-"+mood;
    bub.innerHTML=html;bub.classList.remove("hide");bub.onclick=()=>bub.classList.add("hide");
    if(mood==="happy")Snd.ding();else if(mood==="sad")Snd.buzz();
    if(ttl)timer=setTimeout(()=>bub.classList.add("hide"),ttl);
  }
  return{say,init};
})();

function confetti(n=70){
  let cv=$("#cf");if(!cv){cv=document.createElement("canvas");cv.id="cf";document.body.appendChild(cv)}
  cv.width=innerWidth;cv.height=innerHeight;const g=cv.getContext("2d");
  const cols=["#38bdf8","#4ade80","#fbbf24","#a78bfa","#2dd4bf"];
  const P=Array.from({length:n},()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,s:4+Math.random()*4,c:cols[Math.floor(Math.random()*5)],r:Math.random()*6,vr:(Math.random()-.5)*.4}));
  let t=0;Snd.win();
  (function f(){g.clearRect(0,0,cv.width,cv.height);t++;
    P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;p.r+=p.vr;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);g.restore()});
    if(t<110)requestAnimationFrame(f);else g.clearRect(0,0,cv.width,cv.height)})();
}

const SEG={0:"abcdef",1:"bc",2:"abdeg",3:"abcdg",4:"bcfg",5:"acdfg",6:"acdefg",7:"abc",8:"abcdefg",9:"abcdfg"};
function seg7(d){
  const on=(SEG[d]||"");const R={a:[6,2,28,6],b:[32,6,6,28],c:[32,38,6,28],d:[6,64,28,6],e:[2,38,6,28],f:[2,6,6,28],g:[6,33,28,6]};
  return `<svg viewBox="0 0 40 72">`+Object.keys(R).map(k=>`<rect x="${R[k][0]}" y="${R[k][1]}" width="${R[k][2]}" height="${R[k][3]}" rx="3" fill="${on.includes(k)?'#fb7185':'#2a1f2a'}"/>`).join("")+`</svg>`;
}
function seg(n,digits=1){const s=String(n).padStart(digits,"0");return `<span class="seg">${[...s].map(seg7).join("")}</span>`}
function lever(on,label,click,sub=""){return `<div class="lever ${on?'on':''}" onclick="${click}"><div class="slot"><div class="knob"></div></div><b>${label}</b>${sub?`<small>${sub}</small>`:""}</div>`}
function led(on,cls=""){return `<span class="led ${cls} ${on?'on':''}"></span>`}
document.addEventListener("pointerdown",()=>Volt.init(),{once:true});
