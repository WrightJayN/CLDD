const $=s=>document.querySelector(s);
const Store={
  get(k,d){try{return JSON.parse(localStorage.getItem("cldd."+k))??d}catch(e){return d}},
  set(k,v){localStorage.setItem("cldd."+k,JSON.stringify(v))}
};
const Opt=Object.assign({sound:true,reduce:false,voice:false},Store.get("opt",{}));
const Snd=(()=>{let ac;const beep=(f,d,t="sine",v=.06)=>{if(!Opt.sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}};
  return{click:()=>beep(500,.05),tick:()=>beep(760,.05),ok:()=>{beep(660,.1);setTimeout(()=>beep(990,.16),90)},no:()=>beep(160,.2,"square",.04)}})();
const applyOpt=()=>document.body.classList.toggle("reduce",Opt.reduce);
applyOpt();
const Prog=Store.get("prog",{}); // {lessonId:{reel:true,q:{0:true}}}
const lp=id=>Prog[id]||(Prog[id]={reel:false,q:{}});
const saveProg=()=>Store.set("prog",Prog);
const lessonDone=l=>{const p=lp(l.id);return p.reel&&l.qs.every((_,i)=>p.q[i])};

// ---------------- screens ----------------
let current="menu",classUI=null,labUI=null;
function show(name){
  ["menu","class","lab"].forEach(n=>$("#"+n).classList.toggle("hide",n!=name));
  if(name!="class")Class.leave();
  current=name;
  if(name=="class")Class.open();
  if(name=="lab")Lab.open();
  if(name=="menu")Menu.draw();
}

// ---------------- main menu ----------------
const Menu={
  inp:[1,0,1],
  draw(){
    const [A,B,C]=this.inp,t1=A&&B,t2=(!A)&&C,t3=(!B)&&C,Z=t1||t2||t3?1:0;
    const col=v=>v?"#ffb703":"#5c5f68",y=[60,140,220];
    let s=`<svg viewBox="0 0 640 300" style="width:100%;height:100%"><g fill="none" stroke-width="3" stroke-linejoin="round">`;
    const wire=(d,v)=>`<path d="${d}" stroke="${col(v)}"/>`;
    // inputs
    s+=wire(`M70 60H300`,A)+wire(`M70 140H200V100`,B)+wire(`M70 220H130V240`,C);
    s+=wire(`M230 140H250V92H300`,B)
    s+=`</g>`;
    // simple fixed drawing: three AND gates and an OR gate
    const gate=(x,yy,v,txt)=>`<g transform="translate(${x} ${yy})"><path d="M0 0H27A27 20 0 0 1 27 40H0Z" fill="#222428" stroke="${col(v)}" stroke-width="3"/><text x="18" y="25" style="font:12px Consolas;fill:#8f8d86" text-anchor="middle">${txt}</text></g>`;
    s="";
    s=`<svg viewBox="0 0 640 300" style="width:100%;height:100%;overflow:visible"><g fill="none" stroke-width="3" stroke-linejoin="round">`;
    const nA=!A?1:0,nB=!B?1:0;
    // input rails
    s+=`<path d="M60 50H110" stroke="${col(A)}"/><path d="M60 150H110" stroke="${col(B)}"/><path d="M60 250H110" stroke="${col(C)}"/>`;
    // gate1 AB
    s+=`<path d="M110 50H230" stroke="${col(A)}"/><path d="M110 150V86H230" stroke="${col(B)}"/>`;
    // gate2 A'C
    s+=`<path d="M110 50V122H150" stroke="${col(A)}"/><path d="M178 122H200V138H230" stroke="${col(nA)}"/><path d="M110 250V162H230" stroke="${col(C)}"/>`;
    // gate3 B'C
    s+=`<path d="M110 150V198H150" stroke="${col(B)}"/><path d="M178 198H200V218H230" stroke="${col(nB)}"/><path d="M110 250H230V238" stroke="${col(C)}"/>`;
    // gates outputs to OR
    s+=`<path d="M284 68H380V132H400" stroke="${col(t1)}"/><path d="M284 150H340V148H400" stroke="${col(t2)}"/><path d="M284 230H380V164H400" stroke="${col(t3)}"/><path d="M454 148H560" stroke="${col(Z)}"/></g>`;
    const and=(x,y,v)=>`<path d="M${x} ${y}H${x+27}A27 22 0 0 1 ${x+27} ${y+44}H${x}Z" fill="#222428" stroke="${col(v)}" stroke-width="3"/>`;
    s+=and(230,50,t1)+and(230,128,t2)+and(230,208,t3);
    s+=`<path d="M400 124Q430 124 454 148Q430 172 400 172Q415 148 400 124Z" fill="#222428" stroke="${col(Z)}" stroke-width="3"/>`;
    s+=`<path d="M150 112L178 122L150 132Z" fill="#222428" stroke="${col(nA)}" stroke-width="3"/><circle cx="182" cy="122" r="4" fill="#222428" stroke="${col(nA)}" stroke-width="2"/>`;
    s+=`<path d="M150 188L178 198L150 208Z" fill="#222428" stroke="${col(nB)}" stroke-width="3"/><circle cx="182" cy="198" r="4" fill="#222428" stroke="${col(nB)}" stroke-width="2"/>`;
    [["A",50,A],["B",150,B],["C",250,C]].forEach(([n,yy,v],i)=>{
      s+=`<g style="cursor:pointer" onclick="Menu.inp[${i}]^=1;Snd.click();Menu.draw()"><rect x="14" y="${yy-17}" width="46" height="34" rx="6" fill="${v?'#3a2d08':'#222428'}" stroke="${col(v)}" stroke-width="2"/><text x="37" y="${yy+6}" text-anchor="middle" style="font:700 17px Consolas;fill:${v?'#ffb703':'#8f8d86'}">${n}=${v}</text></g>`;
    });
    s+=`<circle cx="590" cy="148" r="24" fill="${Z?'#ffb703':'#2b2e33'}" stroke="${col(Z)}" stroke-width="3" ${Z?'style="filter:drop-shadow(0 0 10px #ffb703)"':''}/><text x="590" y="154" text-anchor="middle" style="font:700 17px Consolas;fill:${Z?'#1a1b1e':'#8f8d86'}">${Z}</text>`;
    s+=`</svg>`;
    $("#menucirc").innerHTML=s;
  }
};

// ---------------- class mode ----------------
const Class={
  li:Number(Store.get("li",0)),item:"reel",reel:null,mode:"lesson",
  get cls(){return(LESSONS[this.li]||{}).cls||1},
  open(){classUI=this;this.draw()},
  leave(){this.stopReel();Work.stop()},
  NCLS:3,
  seg(){const c=this.mode=="lesson"?this.cls:0;return`<div class="seg">${[1,2,3].map(n=>`<button class="${c==n?'on':''}" onclick="Class.setClass(${n})">Class ${n}</button>`).join("")}<button class="${this.mode=='work'?'on':''}" onclick="Class.worksheet()">Worksheet</button></div>`},
  setClass(c){this.mode="lesson";Work.stop();const idx=this.cls==c?this.li:LESSONS.findIndex(l=>l.cls==c);this.go(idx)},
  worksheet(){this.stopReel();this.mode="work";this.draw()},
  clsLessons(){return LESSONS.map((l,i)=>({l,i})).filter(x=>x.l.cls==this.cls)},
  nextHTML(){
    const nx=LESSONS.findIndex((l,i)=>i>this.li&&l.cls==this.cls);
    if(nx>=0)return`<button class="pri" onclick="Class.go(${nx})">Next lesson</button>`;
    return this.cls<this.NCLS?`<button class="pri" onclick="Class.setClass(${this.cls+1})">Start Class ${this.cls+1}</button>`:`<button class="pri" onclick="Class.worksheet()">Rapid-fire worksheet</button>`;
  },
  draw(){
    if(this.mode=="work"){
      $("#class").innerHTML=`<div class="top"><span class="logo" onclick="show('menu')">CLDD</span><span class="ttl">Class &middot; Worksheet</span>${this.seg()}<button class="ghost" onclick="show('menu')">Menu</button></div><div class="work"><div class="panel center" id="cmain" style="margin:10px"></div></div>`;
      Work.ui();return;
    }
    const L=LESSONS[this.li],cl=this.clsLessons();
    $("#class").innerHTML=`<div class="top"><span class="logo" onclick="show('menu')">CLDD</span><span class="ttl">Class ${this.cls} &middot; ${L.title}</span>${this.seg()}<button class="ghost" onclick="show('menu')">Menu</button></div>
    <div class="tabs">${cl.map((x,n)=>`<div class="tab ${x.i==this.li?'cur':''}" onclick="Class.go(${x.i})"><i class="${lessonDone(x.l)?'done':''}"></i>${n+1}. ${x.l.title}</div>`).join("")}</div>
    <div class="work"><div class="panel side"><h3>Lesson steps</h3><div id="steps"></div></div><div class="panel center" id="cmain"></div>
    <div class="panel side r"><h3>Key idea</h3><div class="body" id="ckey"></div></div></div>`;
    this.steps();this.main();
    const done=cl.filter(x=>lessonDone(x.l)).length;
    $("#ckey").innerHTML=`<p style="margin-top:0">${L.key}</p><p class="mut">Class ${this.cls} lessons complete: ${done} / ${cl.length}</p>${this.nextHTML()}`;
  },
  go(i){this.stopReel();Work.stop();this.mode="lesson";this.li=i;Store.set("li",i);this.item="reel";this.draw()},
  steps(){
    const L=LESSONS[this.li],p=lp(L.id);
    $("#steps").innerHTML=`<div class="step ${this.item=='reel'?'cur':''}" onclick="Class.pick('reel')"><i class="${p.reel?'done':''}"></i>Watch</div>`+L.qs.map((q,i)=>`<div class="step ${this.item===i?'cur':''}" onclick="Class.pick(${i})"><i class="${p.q[i]?'done':''}"></i>Question ${i+1}</div>`).join("");
  },
  pick(it){this.stopReel();this.item=it;this.steps();this.main()},
  main(){
    const L=LESSONS[this.li],box=$("#cmain");
    if(this.item=="reel"){this.reelUI(L,box)}
    else Quiz.show(L,this.item,box);
  },
  // ---- reel player ----
  reelUI(L,box){
    // real video clip first; falls back to the animated reel if the file is missing
    const small=["num","min","alg","kmap","gate","sop"].includes(L.id)&&(matchMedia("(max-width:900px),(pointer:coarse)").matches||(navigator.connection&&navigator.connection.saveData)); // smaller clip for phones
    box.innerHTML=`<div class="reel"><video class="vid" src="video/${L.id}${small?".m":""}.mp4" controls autoplay playsinline preload="auto"></video>
    <div class="ctrl"><button class="ghost" onclick="Class.pick(0)">Skip to questions</button></div></div>`;
    const v=box.querySelector("video");
    v.onended=()=>{lp(L.id).reel=true;saveProg();this.steps();this.tabsDone();
      v.insertAdjacentHTML("afterend",`<div class="cap">Video done. <button class="pri" onclick="Class.pick(0)">Start the questions</button> <button onclick="this.closest('.reel').querySelector('video').play()">Replay</button></div>`)};
    v.onerror=()=>{if(small&&!v.dataset.full){v.dataset.full=1;v.src=`video/${L.id}.mp4`;v.play&&v.play().catch(()=>{})}else this.reelAnim(L,box)};
  },
  reelAnim(L,box){
    box.innerHTML=`<div class="reel"><div class="stage"><div class="scn" id="scn"></div></div><div class="cap" id="cap"></div>
    <div class="ctrl"><button id="pp" onclick="Class.toggle()">Pause</button><button onclick="Class.seek(Class.reel.i-1)">Back</button><div class="dots" id="dots"></div><button onclick="Class.seek(Class.reel.i+1)">Next</button><button class="ghost" onclick="Class.pick(0)">Skip to questions</button></div></div>`;
    this.reel={i:0,paused:false,timers:[],sims:[]};this.playScene(0);
  },
  stopVideo(){document.querySelectorAll("video").forEach(v=>{v.pause();v.removeAttribute("src");v.load();v.remove()})},
  stopReel(){this.stopVideo();if(window.speechSynthesis)speechSynthesis.cancel();const r=this.reel;if(!r)return;r.timers.forEach(clearTimeout);r.sims.forEach(s=>s.destroy());this.reel=null;if(window.speechSynthesis)speechSynthesis.cancel()},
  playScene(i){
    const r=this.reel,L=LESSONS[this.li];if(!r)return;
    r.timers.forEach(clearTimeout);r.timers=[];r.sims.forEach(s=>s.destroy());r.sims=[];
    if(i>=L.reel.length){lp(L.id).reel=true;saveProg();this.reel.i=L.reel.length-1;$("#cap").innerHTML=`Video done. <button class="pri" onclick="Class.pick(0)">Start the questions</button> <button onclick="Class.seek(0)">Replay</button>`;this.steps();this.tabsDone();return}
    r.i=i;const sc=L.reel[i];
    $("#scn").innerHTML=sc.h();$("#cap").textContent=sc.cap;
    $("#scn").querySelectorAll(".mount").forEach(m=>{const s=new Sim(m,{readonly:true,tip:false});s.load(JSON.parse(m.dataset.spec));r.sims.push(s)});
    $("#scn").querySelectorAll(".rv").forEach(e=>r.timers.push(setTimeout(()=>e.classList.add("on"),(+e.dataset.d||0)+50)));
    $("#dots").innerHTML=L.reel.map((s,j)=>`<span class="${j<i?'past':j==i?'cur':''}" style="--ms:${s.ms}ms;--ps:${r.paused?'paused':'running'}" onclick="Class.seek(${j})"></span>`).join("");
    if(Opt.voice&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(sc.cap))}
    if(!r.paused)r.timers.push(setTimeout(()=>this.playScene(i+1),sc.ms));
    r.t0=Date.now();
  },
  seek(i){if(!this.reel)return;this.reel.paused=false;$("#pp").textContent="Pause";this.playScene(Math.max(0,i))},
  toggle(){
    const r=this.reel;if(!r)return;r.paused=!r.paused;$("#pp").textContent=r.paused?"Play":"Pause";
    const sc=$("#dots .cur");if(sc)sc.style.setProperty("--ps",r.paused?"paused":"running");
    if(r.paused){if(window.speechSynthesis)speechSynthesis.pause()}
    else{this.playScene(r.i)}
  },
  tabsDone(){const n=this.clsLessons().findIndex(x=>x.i==this.li);document.querySelectorAll(".tabs .tab i")[n]?.classList.toggle("done",lessonDone(LESSONS[this.li]))}
};

// ---------------- questions ----------------
const norm=s=>s.replace(/[\s·*.]/g,"").replace(/′|’/g,"'").toUpperCase();
const Quiz={
  state:{},
  show(L,i,box){
    const q=L.qs[i],id=L.id+i,st=this.state[id]=this.state[id]||{};
    box.innerHTML=`<div class="qcard"><div class="qn">${L.title} &middot; question ${i+1} of ${L.qs.length}</div><h2>${q.q}</h2><div id="qw"></div><div class="row" style="margin-top:12px"><button class="pri" id="qchk">Check</button><span id="qnext"></span></div><div id="qfb"></div></div>`;
    this["w_"+q.type](q,st,$("#qw"),L,i);
    $("#qchk").onclick=()=>this.check(L,i);
    if(lp(L.id).q[i])this.done(L,i,true);
  },
  w_mc(q,st,w){
    w.innerHTML=`<div class="opts">${q.opts.map((o,k)=>`<button data-k="${k}" class="${st.k===k?'sel':''}">${o}</button>`).join("")}</div>`;
    w.querySelectorAll("button").forEach(b=>b.onclick=()=>{st.k=+b.dataset.k;Snd.click();this.w_mc(q,st,w)});
  },
  w_num(q,st,w){w.innerHTML=`<input type="text" id="qin" placeholder="${q.ph||''}" value="${st.v||''}" style="width:240px;margin:12px 0;font-size:18px" class="mono" autocomplete="off">`;$("#qin").oninput=e=>st.v=e.target.value;$("#qin").onkeydown=e=>{if(e.key=="Enter")$("#qchk").click()}},
  w_bits(q,st,w){
    st.b=st.b||Array(q.n).fill(0);
    w.innerHTML=`<div class="bitsel">${st.b.map((b,k)=>`<div class="bit ${b?'on':''}" data-k="${k}">${b}</div>`).join("")}</div><div class="mono mut">place values ${st.b.map((_,k)=>1<<(q.n-1-k)).join("  ")}</div>`;
    w.querySelectorAll(".bit").forEach(e=>e.onclick=()=>{st.b[+e.dataset.k]^=1;Snd.click();this.w_bits(q,st,w)});
  },
  w_tt(q,st,w){
    const n=q.vars.length;st.t=st.t||Array(1<<n).fill(0);
    let h=`<table class="tt"><tr>${q.vars.map(v=>`<th>${v}</th>`).join("")}<th>${q.out||"F"}</th></tr>`;
    for(let m=0;m<(1<<n);m++)h+=`<tr class="${st.bad&&st.bad.includes(m)?'wrong':''}">${q.vars.map((_,i)=>`<td>${(m>>(n-1-i))&1}</td>`).join("")}<td class="q" data-m="${m}">${st.t[m]}</td></tr>`;
    w.innerHTML=h+`</table>`;
    w.querySelectorAll(".q").forEach(e=>e.onclick=()=>{st.t[+e.dataset.m]^=1;st.bad=null;Snd.click();this.w_tt(q,st,w)});
  },
  w_kmap(q,st,w){
    st.s=st.s||[];w.innerHTML=KM(q.ones,{play:true});
    const sync=()=>w.querySelectorAll(".c").forEach(c=>c.classList.toggle("sel",st.s.includes(+c.dataset.i)));sync();
    w.querySelectorAll(".c").forEach(c=>c.onclick=()=>{const i=+c.dataset.i;st.s=st.s.includes(i)?st.s.filter(x=>x!=i):[...st.s,i];Snd.click();sync()});
  },
  w_build(q,st,w,L,i){
    const OUTS=q.outs||["F"];
    w.innerHTML=`<div id="qsim"></div><div class="mut" style="margin-top:6px">Parts allowed: ${q.allowed.join(", ")}. Use the switches ${q.vars.join(", ")} and the LED${OUTS.length>1?"s":""} ${OUTS.join(", ")}.</div>`;
    const pal=["IN","OUT",...q.allowed];
    if(st.sim)st.sim.destroy();
    const s=new Sim($("#qsim"),{palette:q.allowed,compact:true});st.sim=s;
    if(st.saved)s.load(st.saved);
    else{const ox=Math.max(260,Math.round((s.W-90)/10)*10),gy=n=>Math.round(Math.min(80,300/n)/10)*10;
      q.vars.forEach((v,k)=>s.add("IN",30,50+k*gy(q.vars.length),{label:v,lock:true}));
      if(q.clock)s.add("CLK",30,50+q.vars.length*gy(q.vars.length+1),{label:"CLK",lock:true});
      OUTS.forEach((v,k)=>s.add("OUT",ox,50+k*gy(OUTS.length),{label:v,lock:true}))}
    s.o.onchange=()=>{st.saved=s.save()};
  },
  evalQ(q,st){
    let ok=false,msg="";
    if(q.type=="mc"){if(st.k==null)return{skip:true};ok=st.k===q.a;
      document.querySelectorAll("#qw .opts button").forEach((b,k)=>{b.classList.toggle("right",ok&&k==q.a);b.classList.toggle("wrong",!ok&&k==st.k)})}
    else if(q.type=="num"){ok=q.a.some(a=>norm(a)==norm(st.v||""));if(!ok)msg="Not quite. Check the place values or the complements and try again."}
    else if(q.type=="bits"){const v=st.b.reduce((a,b)=>a*2+b,0);ok=v==q.target;if(!ok)msg=`That is ${v} in decimal. Target ${q.target}.`}
    else if(q.type=="tt"){const n=q.vars.length;st.bad=[];for(let m=0;m<(1<<n);m++){const b=q.vars.map((_,k)=>(m>>(n-1-k))&1);if((q.fn(...b)?1:0)!==st.t[m])st.bad.push(m)}ok=!st.bad.length;if(!ok){msg=`${st.bad.length} row(s) wrong (red).`;this.w_tt(q,st,$("#qw"))}}
    else if(q.type=="kmap"){const a=[...st.s].sort().join(),b=[...q.ans].sort().join();ok=a==b;if(!ok)msg="Not the right cells. A group must be a rectangle of neighbours that share the letters you want."}
    else if(q.type=="build"){const r=q.steps?st.sim.seqVerify(q.steps):q.outs?st.sim.verifyEnv(q.vars,q.outs,q.fn):st.sim.check({vars:q.vars,fn:q.fn});ok=r.ok;if(!ok)msg=r.msg;else if(q.opt&&r.gates>q.opt)msg=`Works. You used ${r.gates} gates; ${q.opt} is possible.`;else msg=`Works with ${r.gates} gates.`}
    return{ok,msg};
  },
  check(L,i){
    const q=L.qs[i],st=this.state[L.id+i],r=this.evalQ(q,st);if(r.skip)return;const ok=r.ok,msg=r.msg;
    if(ok){Snd.ok();lp(L.id).q[i]=true;saveProg();this.done(L,i,false,msg)}
    else{Snd.no();$("#qfb").innerHTML=`<div class="fb bad">${msg||"Not yet. Try again."}</div>`}
  },
  done(L,i,quiet,extra){
    const q=L.qs[i];
    $("#qfb").innerHTML=`<div class="fb"><b class="fire">Correct.</b> ${q.why}${extra?`<br><span class="mut">${extra}</span>`:""}</div>`;
    const last=i==L.qs.length-1;
    $("#qnext").innerHTML=last?Class.nextHTML():`<button class="pri" onclick="Class.pick(${i+1})">Next question</button>`;
    Class.steps();Class.tabsDone();
  }
};


// ---------------- worksheet (rapid fire) ----------------
const Work={
  cfg:{pool:"all",builds:true},run:null,timer:null,
  stop(){clearInterval(this.timer);this.timer=null;if(Quiz.state&&this.run&&this.run.st&&this.run.st.sim)try{this.run.st.sim.destroy()}catch(e){}},
  pool(){return LESSONS.flatMap(L=>L.qs.map((q,i)=>({L,i,q}))).filter(x=>(this.cfg.pool=="all"||x.L.cls==this.cfg.pool)&&(this.cfg.builds||x.q.type!="build"))},
  ui(){
    this.stop();this.run=null;const n=this.pool().length,chip=(k,v,l)=>`<button class="chip ${String(this.cfg[k])==String(v)?'on':''}" onclick="Work.cfg.${k}=${typeof v=="string"?`'${v}'`:v};Work.ui()">${l}</button>`;
    $("#cmain").innerHTML=`<div class="wsstart"><h2>Rapid-fire worksheet</h2><p class="mut">Every question from the lessons, shuffled, one after another. A correct answer jumps straight to the next one. Skip anything that is slow.</p>
    <div class="wsrow"><span>Questions from</span>${chip("pool","all","All classes")}${chip("pool",1,"Class 1")}${chip("pool",2,"Class 2")}${chip("pool",3,"Class 3")}</div>
    <div class="wsrow"><span>Circuit builds</span>${chip("builds",true,"Include")}${chip("builds",false,"Skip them (faster)")}</div>
    <button class="pri" style="margin-top:18px;font-size:17px;padding:12px 26px" onclick="Work.begin()">Start ${n} questions</button></div>`;
  },
  begin(items){
    const pool=items||this.pool().map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.x);
    this.run={items:pool,n:0,first:0,streak:0,best:0,t0:Date.now(),missed:[],hadWrong:false,st:null,locked:false};
    clearInterval(this.timer);this.timer=setInterval(()=>{const t=$("#wst");if(t)t.textContent=this.clock()},500);this.show();
  },
  clock(){const s=Math.floor((Date.now()-this.run.t0)/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")},
  show(){
    const r=this.run;if(r.n>=r.items.length)return this.finish();
    const it=r.items[r.n],q=it.q;r.st={};r.hadWrong=false;r.locked=false;
    $("#cmain").innerHTML=`<div class="ws"><div class="wsbar"><div class="wsp"><i style="width:${r.n/r.items.length*100}%"></i></div><span>${r.n+1} / ${r.items.length}</span><span>streak <b class="fire">${r.streak}</b></span><span id="wst">${this.clock()}</span></div>
    <div class="qcard"><div class="qn">Class ${it.L.cls} &middot; ${it.L.title}</div><h2>${q.q}</h2><div id="qw"></div><div class="row" style="margin-top:12px"><button class="pri" id="qchk">Check</button><button class="ghost" id="wskip">Skip</button></div><div id="qfb"></div></div></div>`;
    Quiz["w_"+q.type](q,r.st,$("#qw"),it.L,it.i);
    $("#qchk").onclick=()=>this.check();$("#wskip").onclick=()=>this.skip();
  },
  check(){
    const r=this.run;if(r.locked)return;const it=r.items[r.n],res=Quiz.evalQ(it.q,r.st);if(res.skip)return;
    if(res.ok){Snd.ok();r.locked=true;if(!r.hadWrong){r.first++;r.streak++;r.best=Math.max(r.best,r.streak)}
      $("#qfb").innerHTML=`<div class="fb"><b class="fire">Correct.</b> ${it.q.why}${res.msg?`<br><span class="mut">${res.msg}</span>`:""}</div>`;
      if(r.st.sim)try{r.st.sim.destroy()}catch(e){}
      setTimeout(()=>{if(this.run===r){r.n++;this.show()}},it.q.type=="build"?1400:900)}
    else{Snd.no();r.hadWrong=true;r.streak=0;$("#qfb").innerHTML=`<div class="fb bad">${res.msg||"Not yet. Try again."}</div>`}
  },
  skip(){const r=this.run;if(r.locked)return;r.missed.push(r.items[r.n]);r.streak=0;if(r.st&&r.st.sim)try{r.st.sim.destroy()}catch(e){}r.n++;this.show()},
  finish(){
    clearInterval(this.timer);const r=this.run,tot=r.items.length;
    $("#cmain").innerHTML=`<div class="wsstart"><h2>Worksheet done</h2><div class="wsscore"><div><b>${r.first}</b><span>right first try</span></div><div><b>${tot}</b><span>questions</span></div><div><b>${r.best}</b><span>best streak</span></div><div><b>${this.clock()}</b><span>time</span></div></div>
    <p class="mut">${r.missed.length?`${r.missed.length} skipped.`:"Nothing skipped."}</p>
    <div class="row" style="justify-content:center;gap:10px">${r.missed.length?`<button class="pri" onclick="Work.begin(Work.run.missed.slice())">Retry skipped</button>`:""}<button class="${r.missed.length?'':'pri'}" onclick="Work.ui()">New worksheet</button><button onclick="show('lab')">Open the Lab</button></div></div>`;
  }
};

// ---------------- lab mode ----------------
const Lab={
  projects:Store.get("lab",null)||[{name:"Circuit 1",data:null}],cur:0,sim:null,
  open(){
    $("#lab").innerHTML=`<div class="top"><span class="logo" onclick="show('menu')">CLDD</span><span class="ttl">Lab</span><button class="ghost" onclick="show('menu')">Menu</button></div>
    <div class="tabs" id="ltabs"></div><div class="work"><div class="center" style="margin:10px 0 10px 10px;overflow:hidden" id="lsim"></div>
    <div class="panel side r"><h3>Properties</h3><div class="body pf" id="lprops"></div></div></div>`;
    this.tabs();this.mount();
  },
  tabs(){
    $("#ltabs").innerHTML=this.projects.map((p,i)=>`<div class="tab ${i==this.cur?'cur':''}" onclick="Lab.go(${i})">${p.name}${this.projects.length>1?` <b onclick="event.stopPropagation();Lab.del(${i})">x</b>`:""}</div>`).join("")+`<div class="tab add" onclick="Lab.pickProject()" title="New project">+</div>`;
  },
  done:Store.get("gp",{}),
  guide(p){return p&&p.guide?GUIDES.find(g=>g.id==p.guide):null},
  mount(){
    if(this.sim)this.sim.destroy();
    const p=this.projects[this.cur],g=this.guide(p);this.res=null;
    this.sim=new Sim($("#lsim"),Object.assign({onchange:()=>{this.persist();this.props()},onselect:()=>this.props()},g?{palette:g.allowed}:{}));
    if(p.data)this.sim.load(p.data);
    else if(g){const s=this.sim,ox=Math.max(400,Math.round((s.W-120)/10)*10),H=Math.max(g.vars.length,g.outs.length);
      g.vars.forEach((v,k)=>s.add("IN",40,40+k*Math.round(Math.min(80,360/g.vars.length)/10)*10,{label:v,lock:true}));
      g.outs.forEach((v,k)=>s.add("OUT",ox,40+k*Math.round(Math.min(80,360/g.outs.length)/10)*10,{label:v,lock:true}));
      if(g.clock)s.add("CLK",40,40+g.vars.length*Math.round(Math.min(80,360/Math.max(1,g.vars.length))/10)*10,{label:"CLK",lock:true});
      s.render();this.persist()}
    this.props();
  },
  pickProject(){
    $("#opts").classList.remove("hide");
    $("#opts").innerHTML=`<div class="box"><h2>New project</h2><div class="plist"><button onclick="Lab.add();$('#opts').classList.add('hide')"><b>Blank circuit</b><span>Free sandbox</span></button>${GUIDES.map((g,i)=>(i==0||GUIDES[i-1].grp!=g.grp?`<div class="plh">${g.grp}</div>`:"")+`<button onclick="Lab.openGuide('${g.id}');$('#opts').classList.add('hide')"><b>${i+1}. ${g.title}</b><span>${this.done[g.id]?"Solved":"Guided"}</span></button>`).join("")}</div><div style="text-align:right;margin-top:14px"><button onclick="$('#opts').classList.add('hide')">Close</button></div></div>`;
  },
  openGuide(id){
    const g=GUIDES.find(x=>x.id==id);this.persist();
    let i=this.projects.findIndex(p=>p.guide==id);
    if(i<0){this.projects.push({name:g.title,data:null,guide:id});i=this.projects.length-1}
    this.cur=i;Store.set("lab",this.projects);this.tabs();this.mount();
  },
  verify(g){return g.steps?this.sim.seqVerify(g.steps):this.sim.verifyEnv(g.vars,g.outs,g.fn)},
  guideCard(g){
    const n=GUIDES.indexOf(g),rows=[];if(!g.steps)for(let i=0;i<(1<<g.vars.length);i++){const env={};g.vars.forEach((v,k)=>env[v]=(i>>(g.vars.length-1-k))&1);rows.push([g.vars.map(v=>env[v]),g.outs.map(o=>g.fn(env)[o])])}
    const r=this.res;
    return `<div class="gcard"><div class="gk">Project ${n+1} of ${GUIDES.length}${this.done[g.id]?" · solved":""}</div><div class="gt">${g.title}</div><div class="gg">${g.goal}</div>
      <div class="gp">Parts: ${g.allowed.join(", ")}</div>
      ${g.steps?`<table class="tt" style="font-size:12px"><tr><th>#</th><th>set</th><th>tick</th>${g.outs.map(v=>`<th>${v}</th>`).join("")}</tr>${g.steps.map((s,i)=>`<tr><td>${i+1}</td><td style="font-size:11px">${Object.entries(s.s||{}).map(([k,v])=>k+"="+v).join(" ")||"-"}</td><td>${s.c?"yes":"-"}</td>${g.outs.map(o=>`<td class="o">${s.exp[o]??"-"}</td>`).join("")}</tr>`).join("")}</table>`:`<table class="tt" style="font-size:12px"><tr>${g.vars.map(v=>`<th>${v}</th>`).join("")}${g.outs.map(v=>`<th>${v}</th>`).join("")}</tr>${rows.map(x=>`<tr>${x[0].map(b=>`<td>${b}</td>`).join("")}${x[1].map(b=>`<td class="o">${b}</td>`).join("")}</tr>`).join("")}</table>`}
      ${g.steps?`<div class="gp">Test it by clicking the switches and the clock. The checker replays these steps in order.</div>`:""}
      <div class="row"><button class="pri" id="gchk">Check</button><button id="ghint">Hint</button></div>
      <div class="gres ${r?(r.ok?'ok':'bad'):''}" id="gres">${r?(r.ok?`Solved with ${r.gates} gate${r.gates==1?'':'s'}.${GUIDES[n+1]?` <button class="pri" onclick="Lab.openGuide('${GUIDES[n+1].id}')">Next project</button>`:" That was the last one."}`:r.msg):""}</div></div>`;
  },
  persist(){this.projects[this.cur].data=this.sim.save();Store.set("lab",this.projects)},
  go(i){this.persist();this.cur=i;this.tabs();this.mount()},
  add(){this.persist();this.projects.push({name:"Circuit "+(this.projects.length+1),data:null});this.cur=this.projects.length-1;this.tabs();this.mount();Store.set("lab",this.projects)},
  del(i){this.projects.splice(i,1);this.cur=Math.min(this.cur,this.projects.length-1);Store.set("lab",this.projects);this.tabs();this.mount()},
  props(){
    const s=this.sim,sel=s.sel&&s.sel.kind=="c"?s.comp(s.sel.id):null,p=this.projects[this.cur];
    const g=this.guide(p);let h=g?this.guideCard(g):"";
    h+=`<label>Project name</label><input type="text" id="pn" value="${p.name}">`;
    if(sel){
      h+=`<label>Selected: ${NAMES[sel.type]}</label>`;
      if((sel.type=="IN"||sel.type=="OUT")&&!sel.lock)h+=`<input type="text" id="pl" maxlength="4" value="${sel.label}">`;
      if(MULTI.includes(sel.type))h+=`<label>Inputs</label><select id="pk">${[2,3,4].map(n=>`<option ${(sel.n||2)==n?'selected':''}>${n}</option>`).join("")}</select>`;
    }
    h+=`<div class="row" style="margin-top:12px"><button id="pd" ${s.sel?'':'disabled'}>Delete selected</button><button id="pc">Clear</button></div>`;
    const t=s.truth();
    h+=`<label style="margin-top:16px">Truth table</label>`;
    if(!t)h+=`<div class="mut" style="font-size:13px">Add switches (up to 6) and an LED to see the truth table.</div>`;
    else h+=`<table class="tt" style="font-size:13px"><tr>${t.ins.map(v=>`<th>${v}</th>`).join("")}${t.outs.map(v=>`<th>${v}</th>`).join("")}</tr>${t.rows.map(r=>`<tr>${r.bits.map(b=>`<td>${b}</td>`).join("")}${r.out.map(o=>`<td class="o">${o}</td>`).join("")}</tr>`).join("")}</table>`;
    $("#lprops").innerHTML=h;
    if(g){$("#gchk").onclick=()=>{this.res=this.verify(g);if(this.res.ok){this.done[g.id]=1;Store.set("gp",this.done);Snd.ok()}else Snd.no();this.props()};
      $("#ghint").onclick=()=>{this.res={ok:false,msg:"Hint: "+g.hint};this.props()}}
    $("#pn").oninput=e=>{p.name=e.target.value||"Circuit";Store.set("lab",this.projects);this.tabs()};
    const pl=$("#pl");if(pl)pl.oninput=e=>{sel.label=e.target.value||"?";s.render();this.persist()};
    const pk=$("#pk");if(pk)pk.onchange=e=>s.setInputs(sel,+e.target.value);
    $("#pd").onclick=()=>s.delSel();$("#pc").onclick=()=>{s.load({comps:[],wires:[],nid:1});this.persist();this.props()};
  }
};

// ---------------- options ----------------
function openOpts(){
  const row=(k,l)=>`<div class="orow"><span>${l}</span><div class="tgl ${Opt[k]?'on':''}" data-k="${k}"></div></div>`;
  $("#opts").classList.remove("hide");
  $("#opts").innerHTML=`<div class="box"><h2>Options</h2>${row("sound","Sound effects")}${row("voice","Read video captions aloud")}${row("reduce","Reduce motion")}<div class="orow"><span>Saved progress</span><button id="rst">Reset</button></div><div style="text-align:right;margin-top:14px"><button class="pri" onclick="$('#opts').classList.add('hide')">Done</button></div></div>`;
  $("#opts").querySelectorAll(".tgl").forEach(t=>t.onclick=()=>{Opt[t.dataset.k]=!Opt[t.dataset.k];t.classList.toggle("on");Store.set("opt",Opt);applyOpt();Snd.click()});
  $("#rst").onclick=()=>{if(confirm("Reset all Class progress and Lab circuits?")){["prog","lab","li"].forEach(k=>localStorage.removeItem("cldd."+k));location.reload()}};
}
$("#opts").addEventListener("pointerdown",e=>{if(e.target.id=="opts")e.target.classList.add("hide")});
show("menu");
