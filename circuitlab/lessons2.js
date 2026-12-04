// Class 2: combinational circuits in use. Same format as lessons.js (reel + qs).
LESSONS.forEach(l=>l.cls=l.cls||1);
const mk=(C,W)=>{const s={comps:[],wires:[],nid:200};C.forEach(([id,type,x,y,e])=>s.comps.push(Object.assign({id,type,x,y},e||{})));W.forEach(([a,b,k],n)=>s.wires.push({id:"w"+n,a,b,k}));return s};
function TTM(vars,outs,rows,o){ // rows: [[inputs],[outputs]]
  o=o||{};let h=`<table class="tt"><tr>${vars.map(v=>`<th>${v}</th>`).join("")}${outs.map(v=>`<th>${v}</th>`).join("")}</tr>`;
  rows.forEach((r,i)=>{h+=`<tr class="rv ${o.hl&&o.hl.includes(i)?'hl':''}" data-d="${(o.d0||0)+i*(o.gap||220)}">${r[0].map(x=>`<td>${x}</td>`).join("")}${r[1].map(x=>`<td class="o">${x}</td>`).join("")}</tr>`});
  return h+"</table>";
}
const all=(n,fn)=>Array.from({length:1<<n},(_,m)=>{const b=Array.from({length:n},(_,i)=>(m>>(n-1-i))&1);return[b,fn(...b).map(x=>x?1:0)]});
const HALF=(v)=>mk([["A","IN",40,40,{label:"A",v:v[0]}],["B","IN",40,120,{label:"B",v:v[1]}],["x","XOR",220,40],["a","AND",220,140],["S","OUT",380,50,{label:"S"}],["C","OUT",380,150,{label:"C"}]],[["A","x",0],["B","x",1],["A","a",0],["B","a",1],["x","S",0],["a","C",0]]);
const FULL=(v)=>mk([["A","IN",20,40,{label:"A",v:v[0]}],["B","IN",20,120,{label:"B",v:v[1]}],["Ci","IN",20,220,{label:"Ci",v:v[2]}],["x1","XOR",160,40],["a1","AND",160,140],["x2","XOR",320,70],["a2","AND",320,170],["o","OR",480,150],["S","OUT",480,60,{label:"S"}],["Co","OUT",600,160,{label:"Co"}]],
  [["A","x1",0],["B","x1",1],["A","a1",0],["B","a1",1],["x1","x2",0],["Ci","x2",1],["x1","a2",0],["Ci","a2",1],["a1","o",0],["a2","o",1],["x2","S",0],["o","Co",0]]);
const MUX=(v)=>mk([["A","IN",20,20,{label:"A",v:v[1]}],["S","IN",20,110,{label:"S",v:v[0]}],["B","IN",20,200,{label:"B",v:v[2]}],["n","NOT",120,100],["a1","AND",260,20],["a2","AND",260,180],["o","OR",420,100],["Y","OUT",560,110,{label:"Y"}]],
  [["A","a1",0],["S","n",0],["n","a1",1],["S","a2",0],["B","a2",1],["a1","o",0],["a2","o",1],["o","Y",0]]);
const DEC=(v)=>mk([["A","IN",20,40,{label:"A",v:v[0]}],["B","IN",20,250,{label:"B",v:v[1]}],["na","NOT",110,100],["nb","NOT",110,190],["y0","AND",290,0],["y1","AND",290,90],["y2","AND",290,180],["y3","AND",290,270],
  ["Y0","OUT",440,10,{label:"Y0"}],["Y1","OUT",440,100,{label:"Y1"}],["Y2","OUT",440,190,{label:"Y2"}],["Y3","OUT",440,280,{label:"Y3"}]],
  [["A","na",0],["B","nb",0],["na","y0",0],["nb","y0",1],["na","y1",0],["B","y1",1],["A","y2",0],["nb","y2",1],["A","y3",0],["B","y3",1],["y0","Y0",0],["y1","Y1",0],["y2","Y2",0],["y3","Y3",0]]);
const ENC=(v)=>mk([["D0","IN",20,10,{label:"D0",v:v[0]}],["D1","IN",20,90,{label:"D1",v:v[1]}],["D2","IN",20,170,{label:"D2",v:v[2]}],["D3","IN",20,250,{label:"D3",v:v[3]}],["o1","OR",240,190],["o0","OR",240,70],["A1","OUT",380,200,{label:"A1"}],["A0","OUT",380,80,{label:"A0"}]],
  [["D2","o1",0],["D3","o1",1],["D1","o0",0],["D3","o0",1],["o1","A1",0],["o0","A0",0]]);

LESSONS.push(
{id:"add",cls:2,title:"Adders",key:"Half adder: S = A XOR B, C = A AND B. A full adder also takes a carry in: two half adders plus an OR make one.",
 reel:[
 {ms:7000,cap:"Binary addition works like decimal: add a column, carry when it overflows. 1 plus 1 is 10, so the sum bit is 0 and the carry is 1.",h:()=>`<div class="eq mono">${R(200,`1 + 1 = <b>10</b>`)}</div>${R(2000,`<div class="tag">sum bit S = 0</div> <div class="tag">carry C = 1</div>`)}`},
 {ms:8500,cap:"A half adder adds two bits. It has two outputs: the sum, called S, and the carry, called C.",h:()=>TTM(["A","B"],["S","C"],all(2,(a,b)=>[a^b,a&b]),{d0:300,gap:300})},
 {ms:8000,cap:"Look at each column. S is 1 when the inputs differ: that is exclusive-OR, or XOR. C is 1 only when both are 1: that is AND.",h:()=>`<div style="display:flex;gap:30px;justify-content:center;align-items:center">${R(200,`<div>S = A ⊕ B</div>${gsvg("XOR")}`)}${R(2400,`<div>C = A · B</div>${gsvg("AND")}`)}</div>`},
 {ms:9000,cap:"So a half adder is one exclusive-OR gate and one AND gate sharing the inputs A and B. Click the switches.",h:()=>mnt("h1",HALF([1,1]))},
 {ms:13500,cap:"A full adder also takes a carry in, called Ci, from the column before. Build it from two half adders: the first adds A and B, its sum goes into the second with Ci, and an OR gate combines the two carries into the carry out. Click the switches.",h:()=>mnt("f1",FULL([1,1,1]))},
 {ms:7500,cap:"The equations: S equals A exclusive-OR B exclusive-OR Ci. Carry out equals A B plus Ci times (A exclusive-OR B). Chain full adders to add longer numbers.",h:()=>`<div class="eq mono">${R(200,`S = A ⊕ B ⊕ Ci`)}${R(1800,`Cout = AB + Ci(A ⊕ B)`)}</div>`}
 ],
 qs:[
 {type:"num",q:"Add in binary: 1 + 1 + 1. Write the two-bit answer (carry then sum).",a:["11"],ph:"two bits",why:"Three ones make 3, which is 11 in binary: sum 1, carry 1."},
 {type:"tt",q:"Half adder: fill in the sum bit S.",vars:["A","B"],out:"S",fn:(a,b)=>a!=b,why:"S is 1 when the inputs differ: XOR."},
 {type:"tt",q:"Half adder: fill in the carry C.",vars:["A","B"],out:"C",fn:(a,b)=>a&&b,why:"A carry happens only for 1 + 1: AND."},
 {type:"mc",q:"A full adder gets A=1, B=1, Ci=0. What are S and Cout?",opts:["S=0, Cout=1","S=1, Cout=0","S=1, Cout=1","S=0, Cout=0"],a:0,why:"1 + 1 + 0 = 2, binary 10: sum 0, carry 1."},
 {type:"build",q:"Build a half adder: S = A xor B and C = A and B.",vars:["A","B"],outs:["S","C"],fn:e=>({S:e.A^e.B,C:e.A&e.B}),allowed:["AND","XOR","OR","NOT"],opt:2,why:"One XOR and one AND."},
 {type:"build",q:"Build a full adder with inputs A, B, Ci and outputs S, Co.",vars:["A","B","Ci"],outs:["S","Co"],fn:e=>({S:e.A^e.B^e.Ci,Co:(e.A&e.B)|(e.Ci&(e.A^e.B))}),allowed:["AND","XOR","OR"],opt:5,why:"Two XOR, two AND, one OR."}
 ]},

{id:"mux",cls:2,title:"Multiplexers",key:"A multiplexer picks one of several inputs using select lines. n select lines choose among 2^n inputs.",
 reel:[
 {ms:6500,cap:"A multiplexer, or MUX, is a data selector. Many inputs, one output, and the select lines decide which input gets through.",h:()=>`<div class="eq mono">${R(200,`<b>many inputs</b> → MUX → <b>one output</b>`)}</div>${R(1800,`<div class="tag">select lines choose</div>`)}`},
 {ms:8500,cap:"Two-to-one multiplexer. When S is 0 the output Y copies A. When S is 1 it copies B.",h:()=>TT(["S","A","B"],(s,a,b)=>s?b:a,{out:"Y",d0:300,gap:250})},
 {ms:7500,cap:"Take the rows where Y is 1 and write the sum of products: Y = S′A + SB. Same method as Class 1.",h:()=>`<div class="eq mono">${R(200,`Y = S${P}A + S B`)}</div>${R(2000,`<div class="tag">S=0 passes A</div> <div class="tag">S=1 passes B</div>`)}`},
 {ms:9500,cap:"Circuit: a NOT gate on S, two AND gates and one OR gate. Flip S and watch which input reaches Y.",h:()=>mnt("m1",MUX([0,1,0]))},
 {ms:8500,cap:"A four-to-one multiplexer has four data inputs, so it needs two select lines S1 S0 to name which one passes.",h:()=>TTM(["S1","S0"],["Y"],[[[0,0],["I0"]],[[0,1],["I1"]],[[1,0],["I2"]],[[1,1],["I3"]]],{d0:300,gap:350})},
 {ms:7000,cap:"Rule: n select lines choose among 2 to the power n inputs. 3 lines give 8 inputs, 4 lines give 16.",h:()=>`<div class="eq mono">${R(200,`inputs = 2<sup>n</sup>`)}</div>${R(1800,`<div class="tag">n = 2 → 4 inputs</div> <div class="tag">n = 3 → 8 inputs</div>`)}`}
 ],
 qs:[
 {type:"mc",q:"How many select lines does an 8-to-1 MUX need?",opts:["3","2","4","8"],a:0,why:"2³ = 8, so three select lines."},
 {type:"tt",q:"Fill in the 2-to-1 MUX: Y = A when S = 0, Y = B when S = 1.",vars:["S","A","B"],out:"Y",fn:(s,a,b)=>s?b:a,why:"Y copies A for S=0 rows and B for S=1 rows."},
 {type:"num",q:"How many data inputs does a MUX with 4 select lines have?",a:["16"],ph:"number",why:"2⁴ = 16."},
 {type:"mc",q:"In a 4-to-1 MUX, S1 S0 = 10 passes which input?",opts:["I2","I1","I3","I0"],a:0,why:"10 in binary is 2, so input I2."},
 {type:"build",q:"Build the 2-to-1 MUX: Y = S′A + SB.",vars:["S","A","B"],outs:["Y"],fn:e=>({Y:e.S?e.B:e.A}),allowed:["AND","OR","NOT"],opt:4,why:"NOT on S, two ANDs, one OR."},
 {type:"build",q:"Build the same 2-to-1 MUX using only NAND gates.",vars:["S","A","B"],outs:["Y"],fn:e=>({Y:e.S?e.B:e.A}),allowed:["NAND"],opt:4,why:"NAND is universal: NAND(S,S) is NOT S, then NAND(NAND(A,S′), NAND(B,S)) is the OR of the two ANDs."}
 ]},

{id:"dec",cls:2,title:"Decoders",key:"A decoder turns an n-bit code into one active output out of 2^n. Each output is a minterm of the inputs.",
 reel:[
 {ms:6500,cap:"A decoder reads a binary code and switches on exactly one output line. n inputs give 2 to the power n outputs.",h:()=>`<div class="eq mono">${R(200,`<b>n-bit code</b> → decoder → <b>one line on</b>`)}</div>${R(1800,`<div class="tag">2 inputs → 4 outputs</div>`)}`},
 {ms:9000,cap:"Two-to-four decoder: A B = 00 lights Y0, 01 lights Y1, 10 lights Y2, 11 lights Y3.",h:()=>TTM(["A","B"],["Y0","Y1","Y2","Y3"],all(2,(a,b)=>[!a&&!b,!a&&b,a&&!b,a&&b]),{d0:300,gap:350})},
 {ms:8000,cap:"Each output is a minterm: Y0 = A′B′, Y1 = A′B, Y2 = AB′, Y3 = AB. This is the minterm idea from Class 1.",h:()=>`<div class="eq mono">${R(200,`Y0 = A${P}B${P}`)}${R(900,`Y1 = A${P}B`)}${R(1600,`Y2 = A B${P}`)}${R(2300,`Y3 = A B`)}</div>`},
 {ms:10000,cap:"Circuit: two NOT gates and four AND gates. Click A and B and see which line lights.",h:()=>mnt("d1",DEC([1,0]))},
 {ms:8000,cap:"Add an enable input, called E: AND every output with E. When E is 0 all outputs are off. Small decoders then combine into big ones.",h:()=>`<div class="eq mono">${R(200,`Yi = E · mi`)}</div>${R(1800,`<div class="tag">E = 0 → all off</div> <div class="tag">E = 1 → normal</div>`)}`},
 {ms:6500,cap:"Decoders pick one memory address, drive seven-segment displays and select chips in a computer.",h:()=>`<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">${R(200,`<div class="tag">memory address</div>`)}${R(900,`<div class="tag">7-segment display</div>`)}${R(1600,`<div class="tag">chip select</div>`)}</div>`}
 ],
 qs:[
 {type:"num",q:"How many outputs does a 3-to-8 decoder have?",a:["8"],ph:"number",why:"2³ = 8 outputs."},
 {type:"tt",q:"2-to-4 decoder, output Y2 (A is the high bit).",vars:["A","B"],out:"Y2",fn:(a,b)=>a&&!b,why:"Y2 is minterm 2: A=1, B=0."},
 {type:"mc",q:"For a 3-to-8 decoder, which input code lights Y5?",opts:["101","110","011","100"],a:0,why:"5 in binary is 101."},
 {type:"mc",q:"Each output of a decoder equals which Boolean idea?",opts:["One minterm of the inputs","The XOR of all inputs","A carry bit","The OR of all inputs"],a:0,why:"Each output is true for exactly one input combination: a minterm."},
 {type:"tt",q:"Decoder with enable E: output Y3 is on only when E, A and B are all 1.",vars:["E","A","B"],out:"Y3",fn:(e,a,b)=>e&&a&&b,why:"Y3 = E·A·B. If E = 0 the output stays off."},
 {type:"build",q:"Build a 2-to-4 decoder: Y0 = A′B′, Y1 = A′B, Y2 = AB′, Y3 = AB.",vars:["A","B"],outs:["Y0","Y1","Y2","Y3"],fn:e=>({Y0:+(!e.A&&!e.B),Y1:+(!e.A&&e.B),Y2:+(e.A&&!e.B),Y3:+(e.A&&e.B)}),allowed:["AND","NOT"],opt:6,why:"Two NOTs and four ANDs."}
 ]},

{id:"enc",cls:2,title:"Encoders",key:"An encoder does the reverse of a decoder: one active input becomes a binary code. A priority encoder picks the highest active input when several are on.",
 reel:[
 {ms:7000,cap:"An encoder is the opposite of a decoder. 2 to the power n input lines go in, an n-bit code comes out: the number of the active input.",h:()=>`<div class="eq mono">${R(200,`<b>one line on</b> → encoder → <b>n-bit code</b>`)}</div>${R(1800,`<div class="tag">4 inputs → 2 bits</div>`)}`},
 {ms:9000,cap:"Four-to-two encoder: D0 gives 00, D1 gives 01, D2 gives 10, D3 gives 11.",h:()=>TTM(["D0","D1","D2","D3"],["A1","A0"],[[[1,0,0,0],[0,0]],[[0,1,0,0],[0,1]],[[0,0,1,0],[1,0]],[[0,0,0,1],[1,1]]],{d0:300,gap:400})},
 {ms:8000,cap:"Read the output columns. A1 is 1 for D2 and D3. A0 is 1 for D1 and D3. D0 needs no gate: 00 is the default.",h:()=>`<div class="eq mono">${R(200,`A1 = D2 + D3`)}${R(1500,`A0 = D1 + D3`)}</div>`},
 {ms:9500,cap:"Circuit: just two OR gates. Click one input at a time.",h:()=>mnt("e1",ENC([0,0,1,0]))},
 {ms:8000,cap:"Problem: if two inputs are on at once the code is wrong. D1 and D2 together give 11, which looks like D3.",h:()=>`<div class="eq mono">${R(200,`D1 = 1, D2 = 1`)}${R(1500,`A1 A0 = <b>11</b> ✗`)}</div>`},
 {ms:7500,cap:"A priority encoder fixes this: when several inputs are on, the highest numbered one wins. Used for interrupts in computers.",h:()=>`<div class="eq mono">${R(200,`D1 = D2 = 1 → <b>10</b>`)}</div>${R(1800,`<div class="tag">highest input wins</div>`)}`}
 ],
 qs:[
 {type:"mc",q:"An 8-to-3 encoder has how many input lines?",opts:["8","3","2","16"],a:0,why:"8 inputs go in, a 3-bit code comes out."},
 {type:"tt",q:"4-to-2 encoder: A0 = D1 + D3. Fill in the table.",vars:["D3","D2","D1"],out:"A0",fn:(d3,d2,d1)=>d1||d3,why:"A0 is 1 whenever D1 or D3 is on. D2 does not matter."},
 {type:"num",q:"4-to-2 encoder with only D2 active. Write A1 A0 as two bits.",a:["10"],ph:"two bits",why:"D2 means the number 2, binary 10."},
 {type:"mc",q:"A plain encoder has D1 and D2 on together. What goes wrong?",opts:["Output shows 11, a wrong code","Nothing, it works","Output shows 00","Output shows 10"],a:0,why:"A1 = D2 + D3 = 1 and A0 = D1 + D3 = 1, so it shows 11."},
 {type:"mc",q:"A priority encoder has D1 and D2 both on. The output is...",opts:["10 (D2 wins)","01","11","00"],a:0,why:"The highest-numbered active input wins."},
 {type:"build",q:"Build a 4-to-2 encoder (D0 not needed): A1 = D2 + D3, A0 = D1 + D3.",vars:["D1","D2","D3"],outs:["A1","A0"],fn:e=>({A1:e.D2|e.D3,A0:e.D1|e.D3}),allowed:["OR"],opt:2,why:"Two OR gates. D3 feeds both."}
 ]}
);
