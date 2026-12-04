// Minimal combinational circuit simulator (inputs, LEDs, gates, wires)
const GATES={
  AND:a=>a.every(Boolean),OR:a=>a.some(Boolean),NOT:a=>!a[0],
  NAND:a=>!a.every(Boolean),NOR:a=>!a.some(Boolean),
  XOR:a=>a.reduce((x,y)=>x^y,0)==1,XNOR:a=>a.reduce((x,y)=>x^y,0)==0
};
const MULTI=["AND","OR","NAND","NOR"];
// sequential parts: edge-triggered flip-flops (DFF, TFF, JKFF) and level-sensitive latches (DL, SR)
const SEQ={DFF:{pins:["D",">"],name:"D FF",edge:1},TFF:{pins:["T",">"],name:"T FF",edge:1},JKFF:{pins:["J",">","K"],name:"JK FF",edge:1},DL:{pins:["D","EN"],name:"D LATCH"},SR:{pins:["S","R"],name:"SR LATCH"}};
const IO=["IN","OUT","CLK"];
const BUBBLE=["NAND","NOR","NOT","XNOR"];
function dims(c){
  if(c.type=="IN"||c.type=="CLK")return{w:40,h:40,n:0};
  if(SEQ[c.type]){const n=SEQ[c.type].pins.length;return{w:60,h:(n+1)*20,n}}
  if(c.type=="OUT")return{w:40,h:40,n:1};
  const n=c.type=="NOT"?1:(c.n||2);return{w:60,h:(n+1)*20,n};
}
const inPin=(c,k)=>{const d=dims(c);return{x:c.x,y:c.y+d.h*(k+1)/(d.n+1)}};
const outPin=c=>{const d=dims(c);return{x:c.x+d.w,y:c.y+d.h/2}};
function gshape(type,h){
  const m=h/2,b=BUBBLE.includes(type),bw=b?50:60;let s="";
  if(type=="AND"||type=="NAND")s=`<path class="g-body" d="M0 0H${bw/2}A${bw/2} ${m} 0 0 1 ${bw/2} ${h}H0Z"/>`;
  else if(type=="NOT")s=`<path class="g-body" d="M0 0L50 ${m}L0 ${h}Z"/>`;
  else{s=`<path class="g-body" d="M0 0Q${bw*.6} 0 ${bw} ${m}Q${bw*.6} ${h} 0 ${h}Q${bw*.28} ${m} 0 0Z"/>`;
    if(type=="XOR"||type=="XNOR")s+=`<path class="g-body" style="fill:none" d="M-8 0Q${bw*.28-8} ${m} -8 ${h}"/>`}
  if(b)s+=`<circle class="g-body" cx="55" cy="${m}" r="5"/>`;
  return s;
}
function icon(type){
  if(type=="IN")return`<svg width="44" height="28" viewBox="0 0 44 28"><rect x="6" y="4" width="26" height="20" rx="4" class="g-body"/><text x="19" y="19" text-anchor="middle" style="font-size:13px">0</text></svg>`;
  if(type=="OUT")return`<svg width="44" height="28" viewBox="0 0 44 28"><circle cx="20" cy="14" r="10" class="g-body"/></svg>`;
  if(type=="CLK")return`<svg width="44" height="28" viewBox="0 0 44 28"><rect x="6" y="4" width="26" height="20" rx="4" class="g-body"/><path d="M11 18H15V10H21V18H27" fill="none" stroke="#c9c5b8" stroke-width="1.5"/></svg>`;
  if(SEQ[type])return`<svg width="44" height="28" viewBox="0 0 44 28"><rect x="8" y="3" width="26" height="22" rx="3" class="g-body"/><text x="21" y="18" text-anchor="middle" style="font-size:9px">${type=="DL"?"DL":type=="SR"?"SR":type.replace("FF","")}</text></svg>`;
  return`<svg width="44" height="28" viewBox="-6 -4 82 48" preserveAspectRatio="xMidYMid meet">${gshape(type,40)}</svg>`;
}
const NAMES={CLK:"Clock",DFF:"D flip-flop",TFF:"T flip-flop",JKFF:"JK flip-flop",DL:"D latch",SR:"SR latch",IN:"Switch",OUT:"LED",AND:"AND",OR:"OR",NOT:"NOT",NAND:"NAND",NOR:"NOR",XOR:"XOR",XNOR:"XNOR"};

class Sim{
  constructor(host,o){
    this.o=Object.assign({palette:["IN","OUT","CLK","AND","OR","NOT","NAND","NOR","XOR","XNOR","SR","DL","DFF","TFF","JKFF"],compact:false,readonly:false,onchange:null,onselect:null,tip:true},o||{});
    this.s={comps:[],wires:[],nid:1};this.sel=null;this.msel=[];this.tmp=null;this.drag=null;this.hist=[];this.redo_=[];
    host.innerHTML=`<div class="sim ${this.o.compact?'compact':''}">${this.o.readonly?"":`<div class="pal">${this.palHTML()}</div>`}<div class="cv" tabindex="0"><svg></svg>${this.o.readonly?"":`<div class="tools"><button data-a="undo" title="Undo (Ctrl+Z)">Undo</button><button data-a="redo" title="Redo (Ctrl+Y)">Redo</button><button data-a="copy" title="Copy (Ctrl+C)">Copy</button><button data-a="paste" title="Paste (Ctrl+V)">Paste</button><button data-a="zout" title="Zoom out">-</button><span class="zl">100%</span><button data-a="zin" title="Zoom in">+</button><button data-a="fitAll" title="Fit circuit in view">Fit</button><button data-a="selAll" title="Select everything (Ctrl+A)">All</button><button data-a="delSel" title="Delete the selection (Delete)">Delete</button><button data-a="togFull" title="Make the sandbox fill the screen">Full</button><button data-a="togHand" title="Pan mode: drag the canvas with one finger">Pan</button></div><button class="xfull pri" data-x="1">Exit full screen</button><button class="tarr tl" tabindex="-1" aria-label="Scroll the toolbar left">&#10094;</button><button class="tarr tr" tabindex="-1" aria-label="Scroll the toolbar right">&#10095;</button><div class="mini" title="Minimap: click or drag to move around"><svg width="150" height="100"></svg></div>`}${this.o.tip&&!this.o.readonly?'<div class="tip">Drag parts in. Drag from a dot to a dot to wire. Click a switch to flip it. Delete removes the selection.</div>':""}</div></div>`;
    this.root=host.firstElementChild;this.cv=this.root.querySelector(".cv");this.svg=this.cv.querySelector("svg");
    this.W=900;this.H=520;this.v={x:0,y:0,k:1};
    if(!this.o.readonly){
      this.root.querySelectorAll(".pi").forEach(p=>p.addEventListener("pointerdown",e=>this.palDown(e,p.dataset.t)));
      this.cv.addEventListener("wheel",e=>{e.preventDefault();this.closeMenu();this.zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
      this.cv.addEventListener("keydown",e=>{if(e.code=="Space"&&!/INPUT|SELECT/.test(e.target.tagName)){this.space=true;e.preventDefault()}});
      this.cv.addEventListener("keyup",e=>{if(e.code=="Space")this.space=false});
      const mini=this.cv.querySelector(".mini"),goto=e=>{const r=mini.getBoundingClientRect(),q=this.mm;if(!q)return;const wx=q.x0+(e.clientX-r.left-q.ox)/q.sc,wy=q.y0+(e.clientY-r.top-q.oy)/q.sc;this.v.x=wx-this.W/this.v.k/2;this.v.y=wy-this.H/this.v.k/2;this.view()};
      mini.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();this.mdrag=true;goto(e)});
      document.addEventListener("pointermove",this.mmv=e=>{if(this.mdrag)goto(e)});document.addEventListener("pointerup",this.mup=()=>{this.mdrag=false});
      this.svg.addEventListener("contextmenu",e=>{e.preventDefault();this.menu(e)});
      document.addEventListener("pointerdown",this.cm=e=>{if(!e.target.closest||!e.target.closest(".ctx"))this.closeMenu()});
      this.cv.querySelectorAll(".tools button").forEach(b=>b.addEventListener("click",()=>{({zin:()=>this.zoomAt(1.25),zout:()=>this.zoomAt(.8)}[b.dataset.a]||(()=>this[b.dataset.a]()))();this.cv.focus()}));
      this.cv.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();(e.key.toLowerCase()=="y"||e.shiftKey)?this.redo():this.undo();return}
        if((e.ctrlKey||e.metaKey)&&/^[cxv]$/i.test(e.key)&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();({c:()=>this.copy(),x:()=>this.cut(),v:()=>this.paste()})[e.key.toLowerCase()]();return}
        if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=="a"){e.preventDefault();this.msel=this.s.comps.map(c=>c.id);this.sel=null;this.render();return}
        if(e.key=="Delete"||e.key=="Backspace"){if(!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();this.delSel()}}});
    }
    const xb=this.root.querySelector(".xfull");if(xb)xb.addEventListener("click",()=>this.togFull(false));
    document.addEventListener("fullscreenchange",this.fc=()=>{if(!document.fullscreenElement&&this.full&&this.fsApi){this.togFull(false)}});
    { const tl=this.cv.querySelector(".tools"),al=this.cv.querySelector(".tarr.tl"),ar=this.cv.querySelector(".tarr.tr");
      if(tl&&al&&ar){const upd=()=>{const o=tl.scrollWidth>tl.clientWidth+4&&getComputedStyle(tl).position=="static";al.style.display=o&&tl.scrollLeft>4?"block":"none";ar.style.display=o&&tl.scrollLeft+tl.clientWidth<tl.scrollWidth-4?"block":"none"};
        tl.addEventListener("scroll",upd);al.addEventListener("click",()=>tl.scrollBy({left:-160,behavior:"smooth"}));ar.addEventListener("click",()=>tl.scrollBy({left:160,behavior:"smooth"}));
        this.tbUpd=upd;if(window.ResizeObserver){this.tbro=new ResizeObserver(upd);this.tbro.observe(tl)}window.addEventListener("resize",upd);setTimeout(upd,50)} }
    this.pts=new Map();this.lp=null;
    this.svg.addEventListener("pointerdown",e=>{ // touch: two fingers pan and pinch-zoom, a long press opens the menu
      if(e.pointerType!="touch"||this.o.readonly)return;
      this.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(this.pts.size==2){this.box=this.drag=this.tmp=this.wd=this.pan=null;clearTimeout(this.lp);const [a,b]=[...this.pts.values()];this.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};this.render()}
      else if(this.pts.size==1){const x=e.clientX,y=e.clientY,tg=e.target;this.lp0={x,y};clearTimeout(this.lp);this.lp=setTimeout(()=>{if(!this.lp0||this.pinch)return;this.box=this.drag=this.tmp=this.wd=null;this.menu({target:tg,clientX:x,clientY:y,preventDefault(){}});this.render()},600)}
    },true);
    document.addEventListener("pointermove",this.tm=e=>{
      if(e.pointerType!="touch"||!this.pts.has(e.pointerId))return;this.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(this.lp0&&Math.hypot(e.clientX-this.lp0.x,e.clientY-this.lp0.y)>10){clearTimeout(this.lp);this.lp0=null}
      if(this.pinch&&this.pts.size>=2){const [a,b]=[...this.pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,p=this.pinch;
        if(p.d>0)this.zoomAt(d/p.d,mx,my);this.v.x-=(mx-p.mx)/this.v.k;this.v.y-=(my-p.my)/this.v.k;this.view();p.d=d;p.mx=mx;p.my=my}
    });
    document.addEventListener("pointerup",this.tu=e=>{if(e.pointerType!="touch")return;this.pts.delete(e.pointerId);clearTimeout(this.lp);this.lp0=null;if(this.pts.size<2)this.pinch=null});
    document.addEventListener("pointercancel",this.tu);
    this.svg.addEventListener("pointerdown",e=>this.down(e));
    this.mv=e=>this.move(e);this.up=e=>this.release(e);
    document.addEventListener("pointermove",this.mv);document.addEventListener("pointerup",this.up);
    if(window.ResizeObserver&&!this.o.readonly){this.ro=new ResizeObserver(()=>this.size());this.ro.observe(this.cv)}
    this.size();
  }
  palHTML(){
    const P=this.o.palette,io=P.filter(t=>IO.includes(t)),mem=P.filter(t=>SEQ[t]),g=P.filter(t=>!IO.includes(t)&&!SEQ[t]);
    const item=t=>`<div class="pi" data-t="${t}">${icon(t)}<span>${NAMES[t]}</span></div>`;
    return(io.length?`<h4>INPUT / OUTPUT</h4>`+io.map(item).join(""):"")+(g.length?`<h4>GATES</h4>`+g.map(item).join(""):"")+(mem.length?`<h4>MEMORY</h4>`+mem.map(item).join(""):"");
  }
  size(){if(this.o.readonly){this.fit();return}const r=this.svg.getBoundingClientRect();if(r.width>50){this.W=r.width;this.H=r.height}this.view()}
  view(){const v=this.v;this.svg.setAttribute("viewBox",`${v.x} ${v.y} ${this.W/v.k} ${this.H/v.k}`);this.cv.style.backgroundSize=`${20*v.k}px ${20*v.k}px`;this.cv.style.backgroundPosition=`${-v.x*v.k}px ${-v.y*v.k}px`;this.render()}
  zoomAt(f,cx,cy){const r=this.svg.getBoundingClientRect(),sx=cx==null?r.width/2:cx-r.left,sy=cy==null?r.height/2:cy-r.top,v=this.v,wx=v.x+sx/v.k,wy=v.y+sy/v.k;
    v.k=Math.max(.3,Math.min(3,v.k*f));v.x=wx-sx/v.k;v.y=wy-sy/v.k;this.view()}
  fitAll(){const cs=this.s.comps;if(!cs.length){this.v={x:0,y:0,k:1};this.view();return}let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    cs.forEach(c=>{const d=dims(c);x0=Math.min(x0,c.x-30);y0=Math.min(y0,c.y-30);x1=Math.max(x1,c.x+d.w+30);y1=Math.max(y1,c.y+d.h+40)});
    const k=Math.max(.3,Math.min(1.5,this.W/(x1-x0),this.H/(y1-y0)));this.v={k,x:(x0+x1)/2-this.W/k/2,y:(y0+y1)/2-this.H/k/2};this.view()}
  mini(){const m=this.cv.querySelector(".mini");if(!m)return;const v=this.v,cs=this.s.comps,vw=this.W/v.k,vh=this.H/v.k;
    let x0=v.x,y0=v.y,x1=v.x+vw,y1=v.y+vh;cs.forEach(c=>{const d=dims(c);x0=Math.min(x0,c.x-20);y0=Math.min(y0,c.y-20);x1=Math.max(x1,c.x+d.w+20);y1=Math.max(y1,c.y+d.h+20)});
    const MW=150,MH=100,sc=Math.min(MW/(x1-x0),MH/(y1-y0)),ox=(MW-(x1-x0)*sc)/2,oy=(MH-(y1-y0)*sc)/2;this.mm={x0,y0,sc,ox,oy};
    m.querySelector("svg").innerHTML=cs.map(c=>{const d=dims(c);return`<rect x="${ox+(c.x-x0)*sc}" y="${oy+(c.y-y0)*sc}" width="${Math.max(2,d.w*sc)}" height="${Math.max(2,d.h*sc)}" rx="1.5" class="${c.type=="IN"||c.type=="OUT"?"mi":"mg"}"/>`}).join("")+`<rect class="mv" x="${ox+(v.x-x0)*sc}" y="${oy+(v.y-y0)*sc}" width="${vw*sc}" height="${vh*sc}"/>`;
    const z=this.cv.querySelector(".zl");if(z)z.textContent=Math.round(v.k*100)+"%"}
  fit(){
    const cs=this.s.comps;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    cs.forEach(c=>{const d=dims(c);x0=Math.min(x0,c.x-40);y0=Math.min(y0,c.y-10);x1=Math.max(x1,c.x+d.w+60);y1=Math.max(y1,c.y+d.h+26)});
    if(!cs.length){x0=y0=0;x1=300;y1=150}
    this.svg.setAttribute("viewBox",`${x0} ${y0} ${x1-x0} ${y1-y0}`);this.svg.style.maxHeight="300px";this.render();
  }
  destroy(){document.removeEventListener("pointermove",this.mmv);document.removeEventListener("pointerup",this.mup);document.removeEventListener("pointerdown",this.cm);document.removeEventListener("fullscreenchange",this.fc);if(this.full)document.body.classList.remove("simfull");document.removeEventListener("pointermove",this.mv);document.removeEventListener("pointermove",this.tm);document.removeEventListener("pointerup",this.tu);document.removeEventListener("pointercancel",this.tu);clearTimeout(this.lp);document.removeEventListener("pointerup",this.up);if(this.ro)this.ro.disconnect();if(this.tbro)this.tbro.disconnect();if(this.tbUpd)window.removeEventListener("resize",this.tbUpd)}
  // ---- model ----
  comp(id){return this.s.comps.find(c=>c.id==id)}
  load(o){this.s=JSON.parse(JSON.stringify(o));this.s.comps.forEach(c=>{c.x=Math.round(c.x/10)*10;c.y=Math.round(c.y/10)*10});this.sel=null;this.msel=[];this.hist=[JSON.stringify(this.s)];this.redo_=[];this.v={x:0,y:0,k:1};this.size()}
  save(){return JSON.parse(JSON.stringify(this.s))}
  nextLabel(type){
    const used=new Set(this.s.comps.map(c=>c.label)),pool=type=="IN"?"ABCDEFGH":"FGHYZPQ";
    for(const ch of pool)if(!used.has(ch))return ch;return type=="IN"?"X":"Y";
  }
  add(type,x,y,extra){
    const c=Object.assign({id:"c"+this.s.nid++,type,x,y},extra||{});
    if(SEQ[type])c.q=c.q||0;
    if(type=="CLK"){c.v=c.v||0;c.label=c.label||"CLK"}
    if(type=="IN"){c.v=c.v||0;c.label=c.label||this.nextLabel("IN")}
    if(type=="OUT")c.label=c.label||this.nextLabel("OUT");
    this.s.comps.push(c);return c;
  }
  wire(a,b,k){this.s.wires=this.s.wires.filter(w=>!(w.b==b&&w.k==k));this.s.wires.push({id:"w"+this.s.nid++,a,b,k})}
  val(id,m,st){
    m=m||{};st=st||new Set();if(id in m)return m[id];
    const c=this.comp(id);if(!c)return false;if(c.type=="IN"||c.type=="CLK")return m[id]=!!c.v;
    if(SEQ[c.type])return m[id]=!!c.q;
    if(st.has(id))return false;st.add(id);const n=dims(c).n,ins=[];
    for(let k=0;k<n;k++){const w=this.s.wires.find(w=>w.b==id&&w.k==k);ins.push(w?this.val(w.a,m,st):false)}
    st.delete(id);return m[id]=c.type=="OUT"?!!ins[0]:!!GATES[c.type](ins);
  }
  gateCount(){return this.s.comps.filter(c=>!IO.includes(c.type)).length}
  sortedIns(){return this.s.comps.filter(c=>c.type=="IN").sort((a,b)=>a.label<b.label?-1:a.label>b.label?1:0)}
  outs(){return this.s.comps.filter(c=>c.type=="OUT").sort((a,b)=>a.label<b.label?-1:1)}
  truth(){
    if(this.s.comps.some(c=>SEQ[c.type]))return null;
    const ins=this.sortedIns(),outs=this.outs(),n=ins.length;if(!n||!outs.length||n>6)return null;
    const save=ins.map(c=>c.v),rows=[];
    for(let m=0;m<(1<<n);m++){
      const bits=ins.map((c,i)=>(m>>(n-1-i))&1);ins.forEach((c,i)=>c.v=bits[i]);
      const memo={};rows.push({m,bits,out:outs.map(o=>this.val(o.id,memo)?1:0)});
    }
    ins.forEach((c,i)=>c.v=save[i]);return{ins:ins.map(c=>c.label),outs:outs.map(c=>c.label),rows};
  }
  check(g){ // g:{vars:[...],fn:(...bits)=>0|1}
    const outs=this.outs();
    if(!outs.length)return{ok:false,msg:"There is no output LED on the board."};
    if(outs.some(o=>!this.s.wires.some(w=>w.b==o.id)))return{ok:false,msg:"Connect something to the output LED."};
    const bad=this.s.comps.some(c=>!IO.includes(c.type)&&Array.from({length:dims(c).n},(_,k)=>this.s.wires.some(w=>w.b==c.id&&w.k==k)).includes(false));
    const t=this.truth();if(!t)return{ok:false,msg:"Need the switches and an LED."};
    const fails=t.rows.filter(r=>(r.out[0]?1:0)!==(g.fn(...r.bits)?1:0));
    if(fails.length){const r=fails[0];return{ok:false,msg:`Row ${g.vars.map((v,i)=>v+"="+r.bits[i]).join(" ")}: the LED shows ${r.out[0]} but the spec says ${g.fn(...r.bits)?1:0}.`,fail:r}}
    return{ok:true,gates:this.gateCount(),loose:bad};
  }
  verifyEnv(vars,outs,fn){ // multi-output check: fn(env) -> {outLabel:bit}
    const t=this.truth();
    if(!t||t.outs.length!=outs.length||vars.some(v=>!t.ins.includes(v)))return{ok:false,msg:"Keep the locked switches and LEDs on the board."};
    if(this.s.comps.some(c=>c.type=="OUT"&&!this.s.wires.some(w=>w.b==c.id)))return{ok:false,msg:"Every LED needs a wire into it."};
    if(this.s.comps.some(c=>!IO.includes(c.type)&&Array.from({length:dims(c).n},(_,k)=>this.s.wires.some(w=>w.b==c.id&&w.k==k)).includes(false)))return{ok:false,msg:"Some gate has an input with no wire."};
    for(const r of t.rows){const env={};t.ins.forEach((l,i)=>env[l]=r.bits[i]);const exp=fn(env);
      for(let j=0;j<t.outs.length;j++)if((r.out[j]?1:0)!==(exp[t.outs[j]]?1:0))return{ok:false,msg:`When ${t.ins.map((l,i)=>l+"="+r.bits[i]).join(" ")}, ${t.outs[j]} shows ${r.out[j]?1:0} but should be ${exp[t.outs[j]]?1:0}.`}}
    return{ok:true,gates:this.gateCount()};
  }
  inVal(c,k,m){const w=this.s.wires.find(w=>w.b==c.id&&w.k==k);return w?this.val(w.a,m):false}
  latch(){ // level-sensitive latches follow their inputs while enabled
    for(let r=0;r<3;r++){let ch=false;this.s.comps.forEach(c=>{
      if(c.type=="DL"){const m={};if(this.inVal(c,1,m)){const d=this.inVal(c,0,m)?1:0;if((c.q|0)!=d){c.q=d;ch=true}}}
      else if(c.type=="SR"){const m={},S=this.inVal(c,0,m),R=this.inVal(c,1,m);let d=c.q|0;if(S&&!R)d=1;else if(R&&!S)d=0;if(S&&R)d=0;if(d!=(c.q|0)){c.q=d;ch=true}}});if(!ch)break}
  }
  pulse(){ // one rising clock edge: every flip-flop with a wired clock pin updates at the same time
    const ffs=this.s.comps.filter(c=>SEQ[c.type]&&SEQ[c.type].edge),m={},next=[];
    ffs.forEach(c=>{const ck=c.type=="JKFF"?1:1,hasClk=this.s.wires.some(w=>w.b==c.id&&w.k==1);if(!hasClk)return;
      const q=c.q|0;let n=q;
      if(c.type=="DFF")n=this.inVal(c,0,m)?1:0;
      else if(c.type=="TFF")n=this.inVal(c,0,m)?q^1:q;
      else{const J=this.inVal(c,0,m),K=this.inVal(c,2,m);n=((J&&!q)||(!K&&q))?1:0}
      next.push([c,n])});
    next.forEach(([c,n])=>c.q=n);this.latch();
  }
  reset(){this.s.comps.forEach(c=>{if(SEQ[c.type])c.q=0;if(c.type=="CLK"||c.type=="IN")c.v=0})}
  seqVerify(steps){
    const S=this.s;
    if(S.comps.some(c=>c.type=="OUT"&&!S.wires.some(w=>w.b==c.id)))return{ok:false,msg:"Every LED needs a wire into it."};
    if(S.comps.some(c=>!IO.includes(c.type)&&Array.from({length:dims(c).n},(_,k)=>S.wires.some(w=>w.b==c.id&&w.k==k)).includes(false)))return{ok:false,msg:"Some part has an input with no wire."};
    const saveQ=S.comps.map(c=>[c,c.q,c.v]);let res={ok:true,gates:this.gateCount()};
    this.reset();
    for(let i=0;i<steps.length;i++){const st=steps[i];
      S.comps.forEach(c=>{if(c.type=="IN"&&st.s&&c.label in st.s)c.v=st.s[c.label]});
      this.latch();if(st.c)this.pulse();this.latch();
      const m={};for(const o of this.outs()){const exp=st.exp[o.label];if(exp==null)continue;const got=this.val(o.id,m)?1:0;
        if(got!==exp){const d=Object.entries(st.s||{}).map(([k,v])=>k+"="+v).join(" ");res={ok:false,msg:`Step ${i+1}${d?" ("+d+")":""}${st.c?" then a clock tick":""}: ${o.label} shows ${got} but should be ${exp}.`};break}}
      if(!res.ok)break}
    saveQ.forEach(([c,q,v])=>{if(q!==undefined)c.q=q;if(v!==undefined)c.v=v});this.render();return res;
  }
  key(j){const o=JSON.parse(j);o.comps.forEach(c=>{if(c.type=="IN"||c.type=="CLK")delete c.v;delete c.q});return JSON.stringify(o)}
  changed(){
    const j=JSON.stringify(this.s),h=this.hist;
    if(!h.length||this.key(h[h.length-1])!=this.key(j)){h.push(j);if(h.length>100)h.shift();this.redo_=[]}else if(h.length)h[h.length-1]=j;
    if(this.o.onchange)this.o.onchange(this);this.tools()}
  tools(){const b=this.cv.querySelectorAll(".tools button");if(b.length){b[0].disabled=this.hist.length<2;b[1].disabled=!this.redo_.length;b[2].disabled=!this.picked().length;b[3].disabled=!(Sim.clip&&Sim.clip.comps.length)}}
  restore(j){this.s=JSON.parse(j);this.sel=null;this.msel=[];if(this.o.onselect)this.o.onselect(null);this.render();if(this.o.onchange)this.o.onchange(this);this.tools()}
  picked(){const ids=this.msel.length?this.msel:(this.sel&&this.sel.kind=="c"?[this.sel.id]:[]);return ids.map(i=>this.comp(i)).filter(c=>c&&!c.lock)}
  copy(){const cs=this.picked();if(!cs.length)return false;const ids=new Set(cs.map(c=>c.id));
    Sim.clip={comps:JSON.parse(JSON.stringify(cs)),wires:JSON.parse(JSON.stringify(this.s.wires.filter(w=>ids.has(w.a)&&ids.has(w.b)))),n:0};this.tools();return true}
  cut(){if(this.copy())this.delSel()}
  paste(at){const k=Sim.clip;if(!k||!k.comps.length)return;k.n++;let ox=20*k.n,oy=ox;if(at){ox=Math.round(at.x/10)*10-Math.min(...k.comps.map(c=>c.x));oy=Math.round(at.y/10)*10-Math.min(...k.comps.map(c=>c.y))}const map={},made=[];
    k.comps.forEach(c=>{const extra={n:c.n,v:c.v?1:0};if(c.label&&c.type!="IN"&&c.type!="OUT")extra.label=c.label;const m=this.add(c.type,c.x+ox,c.y+oy,extra);map[c.id]=m.id;made.push(m.id)});
    k.wires.forEach(w=>this.wire(map[w.a],map[w.b],w.k));
    this.sel=null;this.msel=made;if(this.o.onselect)this.o.onselect(null);this.render();this.changed()}
  closeMenu(){const m=this.cv&&this.cv.querySelector(".ctx");if(m)m.remove()}
  menu(e){
    this.closeMenu();const t=e.target,cc=t.closest("[data-c]"),ww=t.closest("[data-w]"),p=this.pt(e),r=this.cv.getBoundingClientRect();let it=[];
    if(cc){const c=this.comp(cc.dataset.c);if(!this.msel.includes(c.id))this.select(c.id,"c");
      const many=this.msel.length>1;
      it=[["Copy","Ctrl+C",()=>this.copy()],["Cut","Ctrl+X",()=>this.cut()],["Duplicate","",()=>{this.copy();this.paste()}]];
      if(!many&&c.type=="IN")it.push(["Flip switch","",()=>{c.v=c.v?0:1;this.render();this.changed()}]);
      if(!many&&MULTI.includes(c.type))[2,3,4].filter(n=>n!=(c.n||2)).forEach(n=>it.push(["Make "+n+"-input","",()=>this.setInputs(c,n)]));
      if(!c.lock||many)it.push(["Delete","Del",()=>this.delSel()]);
    }else if(ww){this.select(ww.dataset.w,"w");const w=this.s.wires.find(x=>x.id==ww.dataset.w);
      it=[["Delete wire","Del",()=>this.delSel()]];
      if(w&&(w.m!=null||w.ym!=null))it.unshift(["Reset route","",()=>{delete w.m;delete w.ym;this.render();this.changed()}]);
    }else{
      it=[["Paste here","Ctrl+V",()=>this.paste(p)],["Select all","Ctrl+A",()=>{this.msel=this.s.comps.map(c=>c.id);this.sel=null;this.render()}],["Undo","Ctrl+Z",()=>this.undo()],["Redo","Ctrl+Y",()=>this.redo()]];
      if(!(Sim.clip&&Sim.clip.comps.length))it[0].push(1);if(this.hist.length<2)it[2].push(1);if(!this.redo_.length)it[3].push(1);
    }
    const m=document.createElement("div");m.className="ctx";
    it.forEach(([l,k,f,off])=>{const b=document.createElement("button");b.innerHTML=`<span>${l}</span><i>${k}</i>`;if(off)b.disabled=true;b.onclick=()=>{this.closeMenu();f();this.cv.focus()};m.appendChild(b)});
    this.cv.appendChild(m);m.style.left=Math.min(e.clientX-r.left,r.width-m.offsetWidth-6)+"px";m.style.top=Math.min(e.clientY-r.top,r.height-m.offsetHeight-6)+"px";
  }
  undo(){if(this.hist.length<2)return;this.redo_.push(this.hist.pop());this.restore(this.hist[this.hist.length-1])}
  redo(){if(!this.redo_.length)return;const j=this.redo_.pop();this.hist.push(j);this.restore(j)}
  select(id,kind){this.msel=[];this.sel=id?{id,kind}:null;setTimeout(()=>this.tools&&this.tools());if(this.o.onselect)this.o.onselect(this.sel&&kind=="c"?this.comp(id):null);this.render()}
  delSel(){
    if(this.msel.length){const ids=new Set(this.msel.filter(i=>{const c=this.comp(i);return c&&!c.lock}));this.s.comps=this.s.comps.filter(c=>!ids.has(c.id));this.s.wires=this.s.wires.filter(w=>!ids.has(w.a)&&!ids.has(w.b));this.msel=[];this.sel=null;this.render();this.changed();return}
    if(!this.sel)return;const{id,kind}=this.sel;
    if(kind=="w")this.s.wires=this.s.wires.filter(w=>w.id!=id);
    else{const c=this.comp(id);if(!c||c.lock)return;this.s.comps=this.s.comps.filter(c=>c.id!=id);this.s.wires=this.s.wires.filter(w=>w.a!=id&&w.b!=id)}
    this.sel=null;if(this.o.onselect)this.o.onselect(null);this.render();this.changed();
  }
  setInputs(c,n){c.n=n;this.s.wires=this.s.wires.filter(w=>!(w.b==c.id&&w.k>=n));this.render();this.changed()}
  // ---- pointer ----
  pt(e){const p=this.svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=this.svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0}}
  palDown(e,type){
    e.preventDefault();const p=this.pt(e),c=this.add(type,p.x-30,p.y-20);
    this.drag={id:c.id,dx:30,dy:20,sx:e.clientX,sy:e.clientY,fresh:true,moved:false};this.cv.focus();this.select(c.id,"c");
  }
  selAll(){this.msel=this.s.comps.map(c=>c.id);this.sel=null;this.render()}
  togFull(on){on=on===undefined?!this.full:!!on;this.full=on;this.root.classList.toggle("full",on);document.body.classList.toggle("simfull",on);
    if(on){this.fsApi=false;const f=this.root.requestFullscreen||this.root.webkitRequestFullscreen;if(f)try{const p=f.call(this.root);this.fsApi=true;if(p&&p.catch)p.catch(()=>{this.fsApi=false})}catch(e){this.fsApi=false}}
    else{this.fsApi=false;if(document.fullscreenElement&&document.exitFullscreen)try{document.exitFullscreen()}catch(e){}}
    setTimeout(()=>this.size(),60);setTimeout(()=>this.size(),350);const b=this.cv.querySelector("[data-a=togFull]");if(b)b.textContent=on?"Exit":"Full"}
  togHand(){this.hand=!this.hand;this.box=this.drag=this.tmp=this.wd=null;const b=this.cv.querySelector("[data-a=togHand]");if(b){b.style.borderColor=this.hand?"var(--fire)":"";b.style.color=this.hand?"var(--fire)":""}this.cv.style.cursor=this.hand?"grab":"";}
  down(e){
    if(e.button===2||this.pinch||(e.pointerType=="touch"&&this.pts&&this.pts.size>1))return;
    if(!this.o.readonly&&(e.button===1||this.space||this.hand)){e.preventDefault();this.pan={sx:e.clientX,sy:e.clientY,vx:this.v.x,vy:this.v.y};this.cv.style.cursor="grabbing";return}
    const t=e.target,ro=this.o.readonly;this.cv.focus();
    const po=t.closest("[data-po]"),pi=t.closest("[data-pi]"),cc=t.closest("[data-c]"),ww=t.closest("[data-w]");
    if(!ro&&po){const c=this.comp(po.dataset.po),p=this.pt(e);this.tmp={from:"o",id:c.id,x:p.x,y:p.y};e.preventDefault();return}
    if(!ro&&pi){
      const[id,k]=pi.dataset.pi.split(":"),w=this.s.wires.find(w=>w.b==id&&w.k==+k),p=this.pt(e);
      if(w){this.s.wires=this.s.wires.filter(x=>x!=w);this.tmp={from:"o",id:w.a,x:p.x,y:p.y};this.render();this.changed()}
      else this.tmp={from:"i",id,k:+k,x:p.x,y:p.y};
      e.preventDefault();return;
    }
    if(cc){
      const c=this.comp(cc.dataset.c),p=this.pt(e);
      if(!ro&&!this.msel.includes(c.id))this.select(c.id,"c");
      this.drag={id:c.id,grp:this.msel.includes(c.id)?this.msel.filter(i=>i!=c.id).map(i=>this.comp(i)).filter(Boolean):[],dx:p.x-c.x,dy:p.y-c.y,sx:e.clientX,sy:e.clientY,moved:false,toggle:c.type=="IN"||c.type=="CLK"};e.preventDefault();return;
    }
    let branch=false;
    if(!ro&&ww){ // dragging a bend (the middle segment) reroutes; dragging any other part of the line branches a new wire from its source
      const o=(this.wv||[]).find(u=>u.x.id==ww.dataset.w),p=this.pt(e);
      if(o){let best=-1,bd=1e9;for(let i=0;i<o.v.length-1;i++){const a=o.v[i],b=o.v[i+1];if(a.x==b.x&&a.y==b.y)continue;
          const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy))),d=Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);if(d<bd){bd=d;best=i}}
        branch=!((o.v.length==4&&best==1)||(o.v.length==6&&best==2))}
    }
    if(!ro&&ww&&(branch||e.shiftKey||e.altKey)){const w=this.s.wires.find(x=>x.id==ww.dataset.w),p=this.pt(e);if(w){this.select(w.id,"w");this.tmp={from:"o",id:w.a,x:p.x,y:p.y};e.preventDefault();return}}
    if(!ro&&ww){this.select(ww.dataset.w,"w");this.wd={id:ww.dataset.w,sx:e.clientX,sy:e.clientY,moved:false};e.preventDefault();return}
    if(!ro){const p=this.pt(e);this.box={x0:p.x,y0:p.y,x1:p.x,y1:p.y,moved:false};e.preventDefault()}
  }
  move(e){
    if(this.pan){const p=this.pan;this.v.x=p.vx-(e.clientX-p.sx)/this.v.k;this.v.y=p.vy-(e.clientY-p.sy)/this.v.k;this.view();return}
    if(this.box){const b=this.box,p=this.pt(e);b.x1=p.x;b.y1=p.y;if(Math.hypot(b.x1-b.x0,b.y1-b.y0)>4)b.moved=true;
      if(b.moved){const xa=Math.min(b.x0,b.x1),xb=Math.max(b.x0,b.x1),ya=Math.min(b.y0,b.y1),yb=Math.max(b.y0,b.y1);
        this.sel=null;this.msel=this.s.comps.filter(c=>{const d=dims(c);return c.x<xb&&c.x+d.w>xa&&c.y<yb&&c.y+d.h>ya}).map(c=>c.id);this.render()}return}
    if(this.wd){const d=this.wd;if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>4)d.moved=true;
      if(d.moved){const w=this.s.wires.find(x=>x.id==d.id),A=w&&this.comp(w.a),B=w&&this.comp(w.b);
        if(w&&A&&B){const p=this.pt(e),a=outPin(A),b=inPin(B,w.k),sn=v=>Math.round(v/10)*10;
          if(b.x>=a.x+10)w.m=Math.max(a.x+10,Math.min(b.x-10,sn(p.x)));else w.ym=sn(p.y);this.render()}}
      return}
    if(this.tmp){const T=this.tmp,p=this.pt(e);T.x=p.x;T.y=p.y;T.snap=null;
      // snap to the nearest free-to-use pin within reach
      let best=null,bd=26/this.v.k;this.s.comps.forEach(c=>{if(c.id==T.id)return;const d=dims(c);
        if(T.from=="o")for(let k=0;k<d.n;k++){const q=inPin(c,k),dd=Math.hypot(q.x-p.x,q.y-p.y);if(dd<bd){bd=dd;best={id:c.id,k,pt:q}}}
        else if(c.type!="OUT"){const q=outPin(c),dd=Math.hypot(q.x-p.x,q.y-p.y);if(dd<bd){bd=dd;best={id:c.id,pt:q}}}});
      if(best){T.snap=best;T.x=best.pt.x;T.y=best.pt.y}this.render();return}
    if(this.drag){
      const d=this.drag;if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>4)d.moved=true;
      if(!d.moved||this.o.readonly)return;const c=this.comp(d.id),p=this.pt(e);
      const ox=c.x,oy=c.y;c.x=Math.round((p.x-d.dx)/10)*10;c.y=Math.round((p.y-d.dy)/10)*10;
      (d.grp||[]).forEach(o=>{o.x+=c.x-ox;o.y+=c.y-oy});this.render();
    }
  }
  release(e){
    if(this.pan){this.pan=null;this.cv.style.cursor="";return}
    if(this.box){const b=this.box;this.box=null;if(!b.moved)this.select(null);else this.render();return}
    if(this.wd){const d=this.wd;this.wd=null;if(d.moved)this.changed();return}
    if(this.tmp){
      const T=this.tmp;this.tmp=null;const el=document.elementFromPoint(e.clientX,e.clientY);
      if(T.snap){if(T.from=="o")this.wire(T.id,T.snap.id,T.snap.k);else this.wire(T.snap.id,T.id,T.k);Snd.tick()}
      else if(el&&this.svg.contains(el)){
        if(T.from=="o"){const pi=el.closest("[data-pi]");if(pi){const[id,k]=pi.dataset.pi.split(":");if(id!=T.id){this.wire(T.id,id,+k);Snd.tick()}}}
        else{const po=el.closest("[data-po]");if(po&&po.dataset.po!=T.id){this.wire(po.dataset.po,T.id,T.k);Snd.tick()}}
      }
      this.render();this.changed();return;
    }
    if(this.drag){
      const d=this.drag;this.drag=null;const c=this.comp(d.id);
      if(d.fresh){
        const r=this.cv.getBoundingClientRect(),inside=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom;
        if(!inside||!d.moved){ // click on palette: auto place; drop outside: cancel
          if(d.moved&&!inside){this.s.comps=this.s.comps.filter(x=>x!=c);this.select(null);this.changed();return}
          const n=this.s.comps.length;c.x=140+(n%5)*120;c.y=60+((n/5|0)%5)*90;
        }
        this.render();this.changed();return;
      }
      if(!d.moved&&d.toggle){c.v=c.v?0:1;Snd.click();if(c.type=="CLK"&&c.v)this.pulse();this.render();this.changed();return}
      if(d.moved)this.changed();
    }
  }
  // ---- render ----
  render(){
    this.latch();
    const ev={};const S=this.s;let w="",g="";
    const rects=S.comps.map(c=>{const d=dims(c);return{x0:c.x-6,y0:c.y-6,x1:c.x+d.w+6,y1:c.y+d.h+6,id:c.id}});
    const hit=(p,q,i1,i2)=>rects.some(r=>{if(r.id==i1||r.id==i2)return false;const x0=Math.min(p.x,q.x),x1=Math.max(p.x,q.x),y0=Math.min(p.y,q.y),y1=Math.max(p.y,q.y);return x1>r.x0+5&&x0<r.x1-5&&y1>r.y0+5&&y0<r.y1-5});
    const blocked=(x,y)=>rects.some(r=>x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1);
    // grid A*: finds a path that keeps clear of every part, preferring few bends
    const astar=(a,b)=>{
      const sx=a.x+10,sy=a.y,ex=b.x-10,ey=b.y,G=10,PAD=80;
      let x0=Math.min(sx,ex),x1=Math.max(sx,ex),y0=Math.min(sy,ey),y1=Math.max(sy,ey);rects.forEach(r=>{x0=Math.min(x0,r.x0);x1=Math.max(x1,r.x1);y0=Math.min(y0,r.y0);y1=Math.max(y1,r.y1)});
      x0=Math.floor((x0-PAD)/G);x1=Math.ceil((x1+PAD)/G);y0=Math.floor((y0-PAD)/G);y1=Math.ceil((y1+PAD)/G);
      const Wd=x1-x0+1,key=(cx,cy,d)=>((cy-y0)*Wd+(cx-x0))*4+d,D=[[1,0],[0,1],[-1,0],[0,-1]];
      const scx=sx/G,scy=sy/G,ecx=ex/G,ecy=ey/G,h=(cx,cy)=>Math.abs(cx-ecx)+Math.abs(cy-ecy);
      const open=[[h(scx,scy),0,scx,scy,0]],best=new Map([[key(scx,scy,0),0]]),prev=new Map();let n=0;
      while(open.length&&n++<30000){
        let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;const[,g,cx,cy,d]=open.splice(bi,1)[0];
        if(g>best.get(key(cx,cy,d)))continue;
        if(cx==ecx&&cy==ecy&&d==0){const pts=[];let k=key(cx,cy,d);while(k!=null){const c=Math.floor(k/4),px=c%Wd+x0,py=Math.floor(c/Wd)+y0;pts.unshift({x:px*G,y:py*G});k=prev.get(k)}
          const out=[a,...pts,b].filter((p,i,A)=>!(i&&i<A.length-1&&((A[i-1].x==p.x&&p.x==A[i+1].x)||(A[i-1].y==p.y&&p.y==A[i+1].y))));return out}
        for(let nd=0;nd<4;nd++){if((nd+2)%4==d)continue;const nx=cx+D[nd][0],ny=cy+D[nd][1];
          if(nx<x0||nx>x1||ny<y0||ny>y1)continue;if(blocked(nx*G,ny*G)&&!(nx==ecx&&ny==ecy)&&!(nx==scx&&ny==scy))continue;
          const ng=g+1+(nd!=d?4:0),nk=key(nx,ny,nd);if(best.has(nk)&&best.get(nk)<=ng)continue;best.set(nk,ng);prev.set(nk,key(cx,cy,d));open.push([ng+h(nx,ny),ng,nx,ny,nd])}
      }
      return null};
    const verts0=(a,b,wx)=>{
      if(b.x>=a.x+10){const m=wx.m!=null?wx.m:(lane[wx.id]!=null?lane[wx.id]:Math.round((a.x+b.x)/20)*10);return[a,{x:m,y:a.y},{x:m,y:b.y},b]}
      const ym=wx.ym!=null?wx.ym:Math.round(((a.y+b.y)/2+(a.y==b.y?40:0))/10)*10;return[a,{x:a.x+20,y:a.y},{x:a.x+20,y:ym},{x:b.x-20,y:ym},{x:b.x-20,y:b.y},b];
    };
    const verts=(a,b,wx)=>{const v=verts0(a,b,wx);
      if(wx.m!=null||wx.ym!=null)return v; // a route the user dragged stays as they set it
      for(let i=0;i<v.length-1;i++)if(hit(v[i],v[i+1],wx.a,wx.b))return astar(a,b)||v;
      return v};
    // give wires from different sources their own vertical lane so they cross (with a hop) instead of overlapping
    const lane={},grp={};S.wires.forEach(x=>{const A=this.comp(x.a),B=this.comp(x.b);if(!A||!B||x.m!=null)return;const a=outPin(A),b=inPin(B,x.k);if(b.x<a.x+10)return;
      const base=Math.round((a.x+b.x)/20)*10;(grp[base]=grp[base]||[]).push(x)});
    Object.keys(grp).forEach(k=>{const srcs=[...new Set(grp[k].map(x=>x.a))].sort((p,q)=>this.comp(p).y-this.comp(q).y);
      grp[k].forEach(x=>{const A=this.comp(x.a),B=this.comp(x.b),a=outPin(A),b=inPin(B,x.k),n=srcs.length,r=srcs.indexOf(x.a);
        lane[x.id]=Math.max(a.x+10,Math.min(b.x-10,+k+(r-Math.floor((n-1)/2))*10))})});
    const W=[];S.wires.forEach(x=>{const A=this.comp(x.a),B=this.comp(x.b);if(!A||!B)return;W.push({x,v:verts(outPin(A),inPin(B,x.k),x)})});
    const segs=o=>{const r=[];for(let i=0;i<o.v.length-1;i++){const p=o.v[i],q=o.v[i+1];if(p.x!=q.x||p.y!=q.y)r.push([p,q])}return r};
    W.forEach(o=>o.s=segs(o));this.wv=W;
    const between=(v,p,q)=>v>Math.min(p,q)&&v<Math.max(p,q);
    const onSeg=(pt,[p,q])=>p.x==q.x?(pt.x==p.x&&between(pt.y,p.y,q.y)):(pt.y==p.y&&between(pt.x,p.x,q.x));
    const R=6,dots=new Map();
    const pathOf=o=>{let d="M"+o.v[0].x+" "+o.v[0].y;
      o.s.forEach(([p,q])=>{
        if(p.y==q.y){ // horizontal: hop over other nets' vertical wires
          const dir=q.x>p.x?1:-1,xs=[];
          W.forEach(u=>{if(u.x.a==o.x.a)return;u.s.forEach(([r,t])=>{if(r.x==t.x&&between(r.x,p.x,q.x)&&between(p.y,r.y,t.y))xs.push(r.x)})});
          xs.sort((m,n)=>(m-n)*dir);let last=p.x;
          xs.forEach(x=>{if(Math.abs(x-last)<2*R+1||Math.abs(q.x-x)<R+2)return;d+="H"+(x-dir*R)+"A"+R+" "+R+" 0 0 "+(dir>0?1:0)+" "+(x+dir*R)+" "+p.y;last=x+dir*R});
          d+="H"+q.x;
        }else d+="V"+q.y;
      });return d};
    // junction dots: a bend/end of one wire that lands on a segment of another wire from the same source
    W.forEach(o=>o.v.forEach((pt,i)=>W.forEach(u=>{if(u!==o&&u.x.a==o.x.a&&(u.s.some(sg=>onSeg(pt,sg))||(i>0&&u.v.some((q,j)=>j>0&&q.x==pt.x&&q.y==pt.y&&(u.v[j+1]&&o.v[i+1]?(u.v[j+1].x!=o.v[i+1].x||u.v[j+1].y!=o.v[i+1].y):false)))))dots.set(pt.x+","+pt.y,this.val(o.x.a,ev))})));
    let dg="";dots.forEach((on,k)=>{const[x,y]=k.split(",");dg+=`<circle class="jd ${on?'on':''}" cx="${x}" cy="${y}" r="3.5"/>`});
    W.forEach(o=>{const x=o.x,on=this.val(x.a,ev),d=pathOf(o),sel=this.sel&&this.sel.id==x.id;
      w+=`<path class="w ${on?'on':''} ${sel?'sel':''}" d="${d}"/><path class="wh" data-w="${x.id}" d="${d}"/>`;
    });
    w+=dg;
    // wire labels: switch nets are named after their switch; value chip on the selected wire
    const named=new Set();
    W.forEach(o=>{const A=this.comp(o.x.a);if(A.type!="IN"&&!named.has(A.id)){named.add(A.id);const p=o.v[0];w+=`<text class="wl" x="${p.x+10}" y="${p.y-6}">n${named.size}</text>`}});
    let hs="",mq="";const hint=(x,y,t)=>{hs=`<text class="dh" x="${x}" y="${y}">${t}</text>`;return""};
    if(!this.o.readonly&&this.msel.length)hs=`<g class="dhg"><rect x="10" y="10" width="300" height="24" rx="6"/><text x="22" y="26" class="dh">${this.msel.length} selected · Ctrl+C copy · Del remove</text></g>`;
    else if(!this.o.readonly&&this.sel){ // hint lives in a fixed chip at the top of the canvas, never over a wire
      let t="";
      if(this.sel.kind=="w"){const o=W.find(u=>u.x.id==this.sel.id);if(o)t=`Wire ${this.val(o.x.a,ev)?1:0} · drag line: branch · drag bend: move · Del: remove`}
      else{const c=this.comp(this.sel.id);if(c&&!c.lock)t=`${c.label||c.type} selected · Ctrl+C copy · Del remove`}
      if(t)hs=`<g class="dhg"><rect x="10" y="10" width="${Math.round(t.length*6.3+24)}" height="24" rx="6"/><text x="22" y="26" class="dh">${t}</text></g>`;
    }
    if(this.tmp){const T=this.tmp,c=this.comp(T.id),a=T.from=="o"?outPin(c):inPin(c,T.k),b={x:T.x,y:T.y};
      w+=`<path class="w" style="stroke-dasharray:5 5;stroke:var(--fire)" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`+(T.snap?`<circle class="snapr" cx="${T.snap.pt.x}" cy="${T.snap.pt.y}" r="10"/>`:"")}
    S.comps.forEach(c=>{
      const d=dims(c),v=this.val(c.id,ev),sel=(this.sel&&this.sel.id==c.id)||this.msel.includes(c.id)?"g-sel":"";
      const pin=(cls,attr,x,y,on)=>`<circle class="pin ${on?'on':''}" ${attr} cx="${x}" cy="${y}" r="6"/>`;
      const wired=k=>S.wires.some(x=>x.b==c.id&&x.k==k);
      if(SEQ[c.type]){
        const sq=SEQ[c.type];let pins="",lab="";for(let k=0;k<d.n;k++){const p=inPin(c,k);pins+=pin("","data-pi='"+c.id+":"+k+"'",0,p.y-c.y,wired(k)&&this.val(S.wires.find(x=>x.b==c.id&&x.k==k).a,ev));lab+=`<text x="9" y="${p.y-c.y+4}" style="font-size:11px;fill:var(--mut)">${sq.pins[k]}</text>`}
        g+=`<g transform="translate(${c.x} ${c.y})" class="gc ${sel}" data-c="${c.id}"><rect class="g-body ${c.q?'ffon':''}" width="${d.w}" height="${d.h}" rx="6"/>${lab}<text x="50" y="${d.h/2+4}" text-anchor="end" style="font-size:12px;font-weight:700;fill:${v?'#ffb703':'var(--tx)'}">Q</text><text x="30" y="${d.h+14}" text-anchor="middle" style="font-size:10px;fill:var(--mut)">${sq.name}</text>${pins}${pin("","data-po='"+c.id+"'",d.w,d.h/2,v)}</g>`;
      }else if(c.type=="CLK"){
        g+=`<g transform="translate(${c.x} ${c.y})" class="sw ${v?'on':''} ${sel}" data-c="${c.id}"><rect width="40" height="40" rx="6"/><path d="M8 28H14V14H26V28H32" fill="none" stroke="${v?'#ffb703':'#8f8d86'}" stroke-width="2"/><text x="-8" y="25" text-anchor="end">${c.label}</text>${pin("","data-po='"+c.id+"'",40,20,v)}</g>`;
      }else if(c.type=="IN"){
        g+=`<g transform="translate(${c.x} ${c.y})" class="sw ${v?'on':''} ${sel}" data-c="${c.id}"><rect width="40" height="40" rx="6"/><text class="v" x="20" y="27" text-anchor="middle" style="font-size:18px;font-weight:700">${v?1:0}</text><text x="-8" y="25" text-anchor="end">${c.label}</text>${pin("","data-po='"+c.id+"'",40,20,v)}</g>`;
      }else if(c.type=="OUT"){
        g+=`<g transform="translate(${c.x} ${c.y})" class="led ${v?'on':''} ${sel}" data-c="${c.id}"><circle class="b" cx="20" cy="20" r="16"/><text x="20" y="25" text-anchor="middle" style="font-size:14px;fill:${v?'#1a1b1e':'var(--mut)'}">${v?1:0}</text><text x="46" y="25">${c.label}</text>${pin("","data-pi='"+c.id+":0'",0,20,wired(0)&&v)}</g>`;
      }else{
        let pins="";for(let k=0;k<d.n;k++){const p=inPin(c,k);pins+=pin("","data-pi='"+c.id+":"+k+"'",0,p.y-c.y,wired(k)&&this.val(S.wires.find(x=>x.b==c.id&&x.k==k).a,ev))}
        g+=`<g transform="translate(${c.x} ${c.y})" class="gc ${sel}" data-c="${c.id}">${gshape(c.type,d.h)}<text x="30" y="${d.h+14}" text-anchor="middle" style="font-size:10px;fill:var(--mut)">${c.type}</text>${pins}${pin("","data-po='"+c.id+"'",60,d.h/2,v)}</g>`;
      }
    });
    if(this.box&&this.box.moved){const b=this.box;mq=`<rect class="mq" x="${Math.min(b.x0,b.x1)}" y="${Math.min(b.y0,b.y1)}" width="${Math.abs(b.x1-b.x0)}" height="${Math.abs(b.y1-b.y0)}"/>`}
    this.closeMenu&&this.closeMenu();this.svg.innerHTML=w+g+(hs&&this.v?`<g transform="translate(${this.v.x} ${this.v.y}) scale(${1/this.v.k})">${hs}</g>`:hs)+mq;if(this.cv&&!this.o.readonly)this.mini();if(this.tools&&this.cv)this.tools();
  }
}
