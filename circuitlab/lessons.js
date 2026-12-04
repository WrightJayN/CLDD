// Class mode content: short animated videos ("reels") + interactive questions
const R=(d,h,cls="",tag="div")=>`<${tag} class="rv ${cls}" data-d="${d}">${h}</${tag}>`;
const bitsHTML=(str,d0=0,gap=250)=>`<div class="bigbits">${[...str].map((b,i)=>R(d0+i*gap,`<div class="bit ${b=="1"?'on':''}">${b}</div>`)).join("")}</div>`;
const P="′";
function TT(vars,fn,o){
  o=o||{};const n=vars.length,out=o.out||"F";
  let h=`<table class="tt"><tr>${vars.map(v=>`<th>${v}</th>`).join("")}<th>${out}</th></tr>`;
  for(let m=0;m<(1<<n);m++){
    const b=vars.map((_,i)=>(m>>(n-1-i))&1),y=fn(...b)?1:0,hl=o.hl&&o.hl.includes(m);
    h+=`<tr class="rv ${hl?'hl':''}" data-d="${(o.d0||0)+m*(o.gap||180)}">${b.map(x=>`<td>${x}</td>`).join("")}<td class="o">${y}</td></tr>`;
  }
  return h+"</table>";
}
// K-map (3 variables A / BC) with optional groups
const KCOLS=[0,1,3,2];
function KM(ones,o){
  o=o||{};const gs=o.groups||[];let h=`<div class="km ${o.play?'play':''}" style="grid-template-columns:40px repeat(4,64px)"><div class="h">A\\BC</div>${["00","01","11","10"].map(x=>`<div class="h">${x}</div>`).join("")}`;
  for(let a=0;a<2;a++){
    h+=`<div class="h">${a}</div>`;
    for(let j=0;j<4;j++){
      const i=a*4+KCOLS[j],COL=["#ffb703","#6ec1e4","#b9a0e8"];
      const sh=o.play?"":gs.filter(g=>g.cells.includes(i)).map((g,n)=>`inset 0 0 0 ${3*(n+1)}px ${COL[(g.c||1)-1]}`).join(",");
      const cls=ones.includes(i)?"one ":"";
      h+=`<div class="c ${cls}" ${sh?`style="box-shadow:${sh}"`:""} data-i="${i}"><small>m${i}</small>${o.blank?"":ones.includes(i)?1:0}</div>`;
    }
  }
  return h+"</div>";
}
const gsvg=(t,w=130)=>{const n=t=="NOT"?1:2,y=n==1?[20]:[12,28];return`<svg width="${w}" viewBox="-16 -6 100 52"><g>${gshape(t,40)}<path d="${y.map(v=>`M-16 ${v}H0`).join("")}M64 20H80" fill="none" stroke="#8f8d86" stroke-width="2"/></g></svg>`};
function sopSpec(stage,v){
  const s={comps:[],wires:[],nid:1},C=(id,type,x,y,e)=>s.comps.push(Object.assign({id,type,x,y},e||{})),W=(a,b,k)=>s.wires.push({id:"w"+s.wires.length,a,b,k});
  C("A","IN",40,40,{label:"A",v:v[0]});C("B","IN",40,120,{label:"B",v:v[1]});C("C","IN",40,210,{label:"C",v:v[2]});
  C("g1","AND",300,60);C("g2","AND",300,170);W("A","g1",0);W("B","g1",1);W("C","g2",1);
  if(stage>=2){C("n1","NOT",170,140);W("A","n1",0);W("n1","g2",0)}
  if(stage>=3){C("o1","OR",460,115);C("F","OUT",580,125,{label:"F"});W("g1","o1",0);W("g2","o1",1);W("o1","F",0)}
  return s;
}
const mnt=(id,spec)=>`<div class="mount" data-spec='${JSON.stringify(spec)}'></div>`;

const LESSONS=[
{id:"num",title:"Number systems",key:"A digital circuit sees only 0 and 1. Every row of a truth table, every minterm number and every K-map label is a binary count.",
 reel:[
 {ms:6500,cap:"Computers only know two states: off and on. We write them as 0 and 1. One digit is a bit.",h:()=>bitsHTML("1011",300,600)},
 {ms:9500,cap:"Each place is worth double the one on its right. Add the places that hold a 1.",h:()=>`${bitsHTML("1011",0,150)}<div class="bigbits">${[8,4,2,1].map((p,i)=>R(900+i*250,`<div class="pv">${p}</div>`)).join("")}</div>${R(2300,`<div class="eq">8 + 0 + 2 + 1 = <b>11</b></div>`)}`},
 {ms:10000,cap:"Three inputs give 2 x 2 x 2 = 8 combinations. Counting 0 to 7 in binary lists every one of them.",h:()=>`<table class="tt"><tr><th>decimal</th><th>A</th><th>B</th><th>C</th></tr>${[0,1,2,3,4,5,6,7].map(m=>`<tr class="rv" data-d="${300+m*850}"><td>${m}</td><td>${m>>2&1}</td><td>${m>>1&1}</td><td>${m&1}</td></tr>`).join("")}</table>`},
 {ms:9000,cap:"Long binary is hard to read. Octal groups bits by 3, hex groups them by 4.",h:()=>`${bitsHTML("10111010",0,120)}${R(1400,`<div class="eq">1011 | 1010 &nbsp;&rarr;&nbsp; <b>B A</b> <span class="mut">(hex)</span></div>`)}${R(3400,`<div class="eq">10 | 111 | 010 &nbsp;&rarr;&nbsp; <b>2 7 2</b> <span class="mut">(octal)</span></div>`)}`},
 {ms:9000,cap:"Why it matters: row numbers, minterm numbers like m5 and K-map labels are all binary counts. Get this and the rest of the course clicks.",h:()=>`<div style="font-size:20px;line-height:2.2">${R(300,`Truth table row 5 &rarr; <b class="mono fire">101</b>`)}${R(2200,`Minterm <b class="mono fire">m5</b> &rarr; A B${P} C`)}${R(4200,`K-map cell 5 &rarr; <b class="mono fire">A=1, B=0, C=1</b>`)}</div>`}
 ],
 qs:[
 {type:"mc",q:"A circuit has 4 inputs. How many rows does its truth table have?",opts:["8","12","16","32"],a:2,why:"Each input doubles the rows: 2 x 2 x 2 x 2 = 16."},
 {type:"bits",q:"Set the bits to make decimal 13.",n:4,target:13,why:"13 = 8 + 4 + 1, so 1101."},
 {type:"num",q:"What is binary 1010 in decimal?",a:["10"],ph:"decimal",why:"8 + 2 = 10."},
 {type:"num",q:"Write binary 10110101 in hexadecimal (two characters).",a:["B5"],ph:"hex",why:"1011 = B and 0101 = 5."},
 {type:"mc",q:"In a 3-input truth table, which input combination is row 5?",opts:["100","101","011","110"],a:1,why:"5 = 4 + 1 = 101 in binary, so A=1, B=0, C=1."}
 ]},

{id:"min",title:"Minterms",key:"A minterm is one truth-table row written as a product. Bit 1 keeps the letter, bit 0 uses its complement.",
 reel:[
 {ms:8500,cap:"A client says: ring the alarm F when at least two of three sensors A, B, C fire. Write the truth table.",h:()=>TT(["A","B","C"],(a,b,c)=>a+b+c>=2,{d0:300,gap:700})},
 {ms:7000,cap:"Every row where F = 1 is a minterm. Number them by their binary row: 3, 5, 6, 7.",h:()=>TT(["A","B","C"],(a,b,c)=>a+b+c>=2,{hl:[3,5,6,7],d0:0,gap:60})+R(1500,`<div class="eq">m3, m5, m6, m7</div>`)},
 {ms:10500,cap:"Turn a row into a product. Where the bit is 1 write the letter, where it is 0 write its complement (A with a prime).",h:()=>`${bitsHTML("101",0,200)}${R(1000,`<div class="eq">A=1 &rarr; A &nbsp; B=0 &rarr; B${P} &nbsp; C=1 &rarr; C</div>`)}${R(3500,`<div class="eq">m5 = <b>AB${P}C</b></div>`)}`},
 {ms:8500,cap:"OR the minterms together. This is the sum of products (SOP) form of the function.",h:()=>`<div style="font-size:21px;line-height:2.1" class="mono">${R(200,`m3 = A${P}BC`)}${R(1200,`m5 = AB${P}C`)}${R(2200,`m6 = ABC${P}`)}${R(3200,`m7 = ABC`)}${R(4800,`<b class="fire">F = A${P}BC + AB${P}C + ABC${P} + ABC = &Sigma;m(3,5,6,7)</b>`)}</div>`},
 {ms:8500,cap:"Why it works: a minterm is 1 for exactly one row. Check m5: A=1, B${P}=1, C=1 gives 1. Change any input and one factor becomes 0.".replace("${P}",P).replace("${P}",P),h:()=>`${TT(["A","B","C"],(a,b,c)=>a&&!b&&c,{out:"AB"+P+"C",hl:[5],d0:200,gap:350})}`}
 ],
 qs:[
 {type:"tt",q:"F is 1 when at least two of A, B, C are 1. Click the F cells to set them.",vars:["A","B","C"],fn:(a,b,c)=>a+b+c>=2,why:"Rows 011, 101, 110 and 111 have two or more ones."},
 {type:"num",q:"Write the minterm for row 110 (A=1, B=1, C=0). Use ' for the complement.",a:["ABC'"],ph:"e.g. AB'C",why:"1 keeps the letter, 0 complements it: A B C′."},
 {type:"mc",q:"Row 3 of a three-input table is 011. Which minterm is that?",opts:["A′BC","AB′C","A′B′C","ABC′"],a:0,why:"A=0 becomes A′, B=1 and C=1 stay as letters."},
 {type:"mc",q:"What does m6 mean in a function of A, B, C?",opts:["Row 110: ABC′","Row 011: A′BC","Row 101: AB′C","Six inputs"],a:0,why:"6 = 110, so A=1, B=1, C=0."},
 {type:"mc",q:"F = A′B′C + ABC′. Write it with sigma notation.",opts:["Σm(1,6)","Σm(1,3)","Σm(2,5)","Σm(0,7)"],a:0,why:"A′B′C is 001 = m1, ABC′ is 110 = m6."}
 ]},

{id:"alg",title:"Boolean algebra",key:"X + X′ = 1 lets two minterms that differ in one letter merge into one shorter term. Repeating a term is free (X + X = X).",
 reel:[
 {ms:7000,cap:"Four three-letter terms means many gates. Simplifying gives the same function with fewer parts.",h:()=>`<div class="eq mono">${R(200,`F = A${P}BC + AB${P}C + ABC${P} + ABC`)}</div>${R(2500,`<div class="tag">4 terms, 12 letters</div>`)}`},
 {ms:9500,cap:"Key move: if two terms differ in exactly one letter, factor it out. That letter and its complement add to 1 and vanish.",h:()=>`<div class="eq mono" style="line-height:2">${R(200,`A${P}BC + ABC`)}${R(1800,`= (A${P} + A)BC`)}${R(3400,`= 1 &middot; BC`)}${R(5000,`= <b>BC</b>`)}</div>`},
 {ms:9000,cap:"Do the same for the other pairs, using ABC again each time. Repeating a term is allowed because X + X = X.",h:()=>`<div class="eq mono" style="line-height:2">${R(200,`AB${P}C + ABC = <b>AC</b>`)}${R(2200,`ABC${P} + ABC = <b>AB</b>`)}${R(4200,`<span class="mut">ABC used three times: X + X = X</span>`)}</div>`},
 {ms:7000,cap:"Result: three terms of two letters instead of four terms of three. Fewer gates, fewer wires.",h:()=>`<div class="eq mono">${R(200,`F = <b>AB + BC + AC</b>`)}</div>${R(2200,`<div class="tag">3 terms, 6 letters</div>`)}`},
 {ms:8000,cap:"The catch: spotting the pairs by hand gets error-prone with 4 or 5 variables. That is why we use a Karnaugh map.",h:()=>`<div style="font-size:20px;line-height:2.1">${R(200,`3 variables &rarr; 8 minterms &rarr; easy`)}${R(2200,`4 variables &rarr; 16 minterms &rarr; hmm`)}${R(4200,`<b class="fire">Next: let the map find the pairs.</b>`)}</div>`}
 ],
 qs:[
 {type:"mc",q:"Simplify A′BC + ABC.",opts:["BC","A","AB","1"],a:0,why:"(A′ + A)BC = BC."},
 {type:"mc",q:"Which rule lets XY + XY′ become X?",opts:["Y + Y′ = 1","Y · Y = Y","Y + 1 = 1","Y · 0 = 0"],a:0,why:"X(Y + Y′) = X · 1 = X."},
 {type:"mc",q:"Simplify A′B′ + A′B.",opts:["A′","B","A′B′","1"],a:0,why:"A′(B′ + B) = A′."},
 {type:"mc",q:"Why may one minterm be reused in two different pairs?",opts:["X + X = X, so repeats cost nothing","It cannot be reused","Because X · X′ = 1","Only for 3 variables"],a:0,why:"Adding a duplicate term does not change the function."},
 {type:"mc",q:"Simplify AB + AB′ + A′B.",opts:["A + B","AB","A′ + B","1"],a:0,why:"AB + AB′ = A, leaving A + A′B. Reuse AB: A + AB + A′B = A + B."}
 ]},

{id:"kmap",title:"K-map & Gray code",key:"Gray code order makes neighbouring cells differ by one bit, so any group of neighbours merges. Group 1, 2, 4 or 8 ones; the letters that do not change survive.",
 reel:[
 {ms:7500,cap:"Two minterms that differ in only one bit merge. 101 and 111 differ only in B, so they become AC.",h:()=>`<div style="font-size:22px;line-height:2.2" class="mono">${R(200,`101 &rarr; AB${P}C`)}${R(1500,`111 &rarr; ABC`)}${R(3000,`B changes, A and C stay: <b class="fire">AC</b>`)}</div>`},
 {ms:9500,cap:"So order the map so neighbours differ by one bit. Counting 00 01 10 11 breaks this (01 to 10 flips two bits). Gray code 00 01 11 10 fixes it.",h:()=>`<div class="row center-r" style="gap:50px">${R(200,`<div class="mut">binary</div><div class="eq mono">00 01 10 11</div><div class="bad-t">01 &rarr; 10 flips 2 bits</div>`)}${R(2800,`<div class="mut">Gray code</div><div class="eq mono"><b>00 01 11 10</b></div><div class="good-t">every step flips 1 bit</div>`)}</div>`},
 {ms:8000,cap:"Fill the map for the alarm. Each cell is one row of the truth table. Put a 1 where F = 1.",h:()=>KM([3,5,6,7])},
 {ms:12000,cap:"Circle rectangles of 1, 2, 4 or 8 ones. Edges wrap around. Read off the letters that stay constant in each group.",h:()=>`${KM([3,5,6,7],{groups:[{cells:[3,7],c:1},{cells:[5,7],c:2},{cells:[6,7],c:3}]})}<div class="row center-r mono" style="font-size:20px;gap:20px">${R(900,`<span style="color:#ffb703">BC</span>`)}${R(2800,`<span style="color:#6ec1e4">AC</span>`)}${R(4700,`<span style="color:#b9a0e8">AB</span>`)}${R(6600,`<b class="fire">F = AB + BC + AC</b>`)}</div>`},
 {ms:8500,cap:"Same answer as the algebra, but the map shows the pairs instead of making you hunt for them.",h:()=>`<div style="font-size:20px;line-height:2.1">${R(200,`Algebra: <span class="mut">find pairs yourself, easy to miss one</span>`)}${R(2400,`K-map: <b class="fire">neighbours are pairs, you just circle</b>`)}${R(4600,`Bigger group = fewer letters = smaller circuit`)}</div>`}
 ],
 qs:[
 {type:"mc",q:"Which order is the 2-bit Gray code?",opts:["00 01 10 11","00 01 11 10","00 10 01 11","11 10 01 00"],a:1,why:"Each step changes exactly one bit: 00, 01, 11, 10."},
 {type:"kmap",q:"Click the cells of the group that gives BC (A is free).",ones:[3,5,6,7],ans:[3,7],why:"Cells 3 (011) and 7 (111) share B=1 and C=1, A changes."},
 {type:"kmap",q:"Click the cells of the group that gives AB.",ones:[3,5,6,7],ans:[6,7],why:"Cells 6 (110) and 7 (111) share A=1 and B=1."},
 {type:"kmap",q:"F = A′. Click all four cells in the group (the whole top row).",ones:[0,1,2,3],ans:[0,1,2,3],why:"A=0 for cells 0 to 3, B and C take every value. One group of 4 leaves just A′."},
 {type:"mc",q:"A group of 4 ones on a 3-variable map leaves how many letters?",opts:["1","2","3","0"],a:0,why:"Each doubling removes one letter: 8 cells leaves 0 (F=1), 4 leaves 1, 2 leaves 2."}
 ]},

{id:"gate",title:"Logic gates",key:"A gate is a one-line rule. AND needs all inputs 1, OR needs any, NOT flips, XOR needs a difference. A bubble on the output means NOT.",
 reel:[
 {ms:8000,cap:"AND: the output is 1 only when every input is 1. Think of two switches in a row.",h:()=>`<div class="row center-r" style="gap:40px">${R(200,gsvg("AND"))}${TT(["A","B"],(a,b)=>a&&b,{out:"A·B",d0:600,gap:500})}</div>`},
 {ms:8000,cap:"OR: the output is 1 when at least one input is 1. Two switches side by side.",h:()=>`<div class="row center-r" style="gap:40px">${R(200,gsvg("OR"))}${TT(["A","B"],(a,b)=>a||b,{out:"A+B",d0:600,gap:500})}</div>`},
 {ms:7000,cap:"NOT: one input, and it flips. 0 becomes 1, 1 becomes 0. We write it with a prime or a bar.",h:()=>`<div class="row center-r" style="gap:40px">${R(200,gsvg("NOT",110))}${TT(["A"],a=>!a,{out:"A"+P,d0:600,gap:700})}</div>`},
 {ms:9000,cap:"NAND and NOR are AND and OR with a bubble: the same rule, then flipped.",h:()=>`<div class="row center-r" style="gap:34px">${R(200,gsvg("NAND",110)+TT(["A","B"],(a,b)=>!(a&&b),{out:"NAND",d0:500,gap:300}))}${R(2400,gsvg("NOR",110)+TT(["A","B"],(a,b)=>!(a||b),{out:"NOR",d0:2700,gap:300}))}</div>`},
 {ms:8000,cap:"XOR: 1 when the inputs are different. XNOR is the opposite: 1 when they match.",h:()=>`<div class="row center-r" style="gap:34px">${R(200,gsvg("XOR",110)+TT(["A","B"],(a,b)=>a!=b,{out:"XOR",d0:500,gap:350}))}</div>`}
 ],
 qs:[
 {type:"tt",q:"Fill in the OR gate: F = A + B.",vars:["A","B"],fn:(a,b)=>a||b,why:"OR is 1 whenever at least one input is 1."},
 {type:"tt",q:"Fill in the NAND gate: F = (A·B)′.",vars:["A","B"],fn:(a,b)=>!(a&&b),why:"AND gives 1 only for 11, NAND flips every row."},
 {type:"tt",q:"Fill in the XOR gate.",vars:["A","B"],fn:(a,b)=>a!=b,why:"XOR is 1 only when the inputs differ."},
 {type:"tt",q:"F = A · B′ (A AND NOT B).",vars:["A","B"],fn:(a,b)=>a&&!b,why:"Only A=1, B=0 makes both A and B′ equal 1."},
 {type:"mc",q:"Which gate is 1 only when its inputs are different?",opts:["XOR","NOR","AND","XNOR"],a:0,why:"XOR means exclusive OR: one or the other, not both."},
 {type:"mc",q:"NOR is the same as...",opts:["OR followed by NOT","AND followed by NOT","NOT followed by AND","XOR"],a:0,why:"The bubble means invert the OR result."}
 ]},

{id:"sop",title:"SOP to circuit",key:"One AND gate per product term, a NOT for each complemented letter, one OR gate to join the products. Then test every row.",
 reel:[
 {ms:6500,cap:"Goal: build F = AB + A′C. Read it as two product terms joined by OR.",h:()=>`<div class="eq mono">${R(200,`F = <b>AB</b> + <b>A${P}C</b>`)}</div>${R(2200,`<div class="tag">term 1: AB</div> <div class="tag">term 2: A${P}C</div>`)}`},
 {ms:7500,cap:"Step 1: one AND gate for each product term. Wire in the letters.",h:()=>mnt("s1",sopSpec(1,[0,0,0]))},
 {ms:7500,cap:"Step 2: A′ is a complemented letter. Put a NOT gate on A before the second AND.",h:()=>mnt("s2",sopSpec(2,[0,0,0]))},
 {ms:7500,cap:"Step 3: join the product terms with an OR gate and send it to the output.",h:()=>mnt("s3",sopSpec(3,[0,0,0]))},
 {ms:10500,cap:"Test it: flip the switches. A=0, B=1, C=1 makes A′C = 1, so F lights. You can click the switches here.",h:()=>mnt("s4",sopSpec(3,[0,1,1]))}
 ],
 qs:[
 {type:"build",q:"Build F = A · B.",vars:["A","B"],fn:(a,b)=>a&&b,allowed:["AND"],why:"A single AND gate."},
 {type:"build",q:"Build F = A′ · B. You will need a NOT.",vars:["A","B"],fn:(a,b)=>!a&&b,allowed:["AND","NOT"],why:"NOT on A, then AND with B."},
 {type:"build",q:"Build F = AB + A′C from the video.",vars:["A","B","C"],fn:(a,b,c)=>(a&&b)||(!a&&c),allowed:["AND","OR","NOT"],opt:4,why:"2 ANDs, 1 NOT, 1 OR."},
 {type:"build",q:"Build the alarm: F = AB + BC + AC.",vars:["A","B","C"],fn:(a,b,c)=>a+b+c>=2,allowed:["AND","OR"],opt:4,why:"3 ANDs feeding one 3-input OR (or two 2-input ORs)."},
 {type:"mc",q:"How many AND gates does F = AB + A′C + BC′ need in plain SOP form?",opts:["3","2","4","1"],a:0,why:"One AND per product term."}
 ]}
];
