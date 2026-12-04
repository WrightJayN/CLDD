// Class 3: sequential circuits and memory
const SRD=(v)=>mk([["S","IN",20,40,{label:"S",v:v[0]}],["R","IN",20,120,{label:"R",v:v[1]}],["l","SR",200,40,{q:v[2]||0}],["Q","OUT",340,50,{label:"Q"}]],[["S","l",0],["R","l",1],["l","Q",0]]);
const DLD=(v)=>mk([["D","IN",20,40,{label:"D",v:v[0]}],["E","IN",20,120,{label:"EN",v:v[1]}],["l","DL",200,40,{q:v[2]||0}],["Q","OUT",340,50,{label:"Q"}]],[["D","l",0],["E","l",1],["l","Q",0]]);
const FFD=(t,inl,v)=>mk([["D","IN",20,40,{label:inl,v:v[0]}],["K","CLK",20,130,{label:"CLK"}],["f",t,200,40,{q:v[1]||0}],["Q","OUT",340,50,{label:"Q"}]],[["D","f",0],["K","f",1],["f","Q",0]]);
const REG2=()=>mk([["D1","IN",20,20,{label:"D1",v:1}],["D0","IN",20,140,{label:"D0",v:0}],["K","CLK",20,260,{label:"CLK"}],["f1","DFF",200,20],["f0","DFF",200,140],["Q1","OUT",340,30,{label:"Q1"}],["Q0","OUT",340,150,{label:"Q0"}]],[["D1","f1",0],["D0","f0",0],["K","f1",1],["K","f0",1],["f1","Q1",0],["f0","Q0",0]]);
const SHIFT=()=>mk([["Din","IN",20,20,{label:"DIN",v:1}],["K","CLK",20,150,{label:"CLK"}],["f0","DFF",160,20],["f1","DFF",300,20],["f2","DFF",440,20],["Q0","OUT",160,150,{label:"Q0"}],["Q1","OUT",300,150,{label:"Q1"}],["Q2","OUT",440,150,{label:"Q2"}]],
  [["Din","f0",0],["f0","f1",0],["f1","f2",0],["K","f0",1],["K","f1",1],["K","f2",1],["f0","Q0",0],["f1","Q1",0],["f2","Q2",0]]);
const CNT=()=>mk([["En","IN",20,30,{label:"EN",v:1}],["K","CLK",20,200,{label:"CLK"}],["t0","TFF",200,20],["a","AND",200,130],["t1","TFF",360,130],["Q0","OUT",360,20,{label:"Q0"}],["Q1","OUT",500,140,{label:"Q1"}]],
  [["En","t0",0],["K","t0",1],["En","a",0],["t0","a",1],["a","t1",0],["K","t1",1],["t0","Q0",0],["t1","Q1",0]]);
const CELL=()=>mk([["D","IN",20,20,{label:"D",v:1}],["L","IN",20,120,{label:"LD",v:1}],["K","CLK",20,230,{label:"CLK"}],["n","NOT",120,110],["a1","AND",260,20],["a2","AND",260,130],["o","OR",400,70],["f","DFF",520,60],["Q","OUT",660,70,{label:"Q"}]],
  [["D","a1",0],["L","a1",1],["L","n",0],["n","a2",0],["f","a2",1],["a1","o",0],["a2","o",1],["o","f",0],["K","f",1],["f","Q",0]]);
const TICK=`<div class="eq mono">CLK: 0 → <b>1</b> = tick</div>`;

LESSONS.push(
{id:"lat",cls:3,title:"Latches",key:"Combinational circuits only look at the present inputs. Sequential circuits remember. The simplest memory is the SR latch (set, reset, hold); the D latch stores D while enable is 1.",
 reel:[
 {ms:7500,cap:"Combinational circuits forget: the output depends only on the current inputs. Sequential circuits remember: the output depends on the inputs and on stored state.",h:()=>`<div style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap">${R(200,`<div class="tag">combinational: output = f(inputs)</div>`)}${R(1800,`<div class="tag">sequential: output = f(inputs, state)</div>`)}</div>`},
 {ms:9000,cap:"The simplest memory is the set-reset latch, or SR latch. S sets the output Q to 1, R resets Q to 0, and with both off it holds the last value.",h:()=>TTM(["S","R"],["Q next"],[[[0,0],["holds Q"]],[[0,1],["0"]],[[1,0],["1"]],[[1,1],["invalid"]]],{d0:300,gap:450})},
 {ms:10000,cap:"Try it: click S on, then off again. Q stays 1. That is memory. Click R to clear it.",h:()=>mnt("sr1",SRD([0,0,0]))},
 {ms:7000,cap:"S = R = 1 asks the latch to set and reset at once. There is no valid answer, so designers avoid that input.",h:()=>`<div class="eq mono">${R(200,`S = 1, R = 1 → <b>forbidden</b>`)}</div>`},
 {ms:10000,cap:"The D latch removes the problem. It has one data input, D, and an enable input, EN. While EN is 1, Q follows D. When EN is 0, Q is frozen.",h:()=>mnt("dl1",DLD([1,0,0]))},
 {ms:7500,cap:"A latch is level sensitive: it listens the whole time enable is high. Next we meet flip-flops, which listen at one instant only.",h:()=>`<div class="eq mono">${R(200,`EN = 1 → Q follows D`)}${R(1500,`EN = 0 → Q holds`)}</div>`}
 ],
 qs:[
 {type:"mc",q:"Which kind of circuit has memory?",opts:["Sequential","Combinational","Both","Neither"],a:0,why:"Sequential outputs depend on stored state as well as the inputs."},
 {type:"mc",q:"SR latch with S = 0, R = 0 and Q = 1. What is Q next?",opts:["1 (it holds)","0","Invalid","It toggles"],a:0,why:"With both inputs off the latch keeps its last value."},
 {type:"mc",q:"Which SR latch input combination is forbidden?",opts:["S = 1, R = 1","S = 0, R = 0","S = 1, R = 0","S = 0, R = 1"],a:0,why:"Set and reset at the same time has no valid result."},
 {type:"mc",q:"A D latch has EN = 0 and D changes. What happens to Q?",opts:["Nothing: Q holds","Q follows D","Q toggles","Q becomes 0"],a:0,why:"The latch is closed while enable is 0."},
 {type:"num",q:"D latch with EN = 1 and D = 1. What is Q?",a:["1"],ph:"0 or 1",why:"While enable is 1, Q follows D."},
 {type:"build",q:"Build a gated memory: a D latch whose enable is E1 AND E2.",vars:["D","E1","E2"],outs:["Q"],steps:[{s:{D:1,E1:1,E2:1},exp:{Q:1}},{s:{D:0,E1:1,E2:0},exp:{Q:1}},{s:{D:0,E1:1,E2:1},exp:{Q:0}}],allowed:["AND","DL"],opt:2,why:"AND the two enables and wire the result to the latch's EN pin."}
 ]},

{id:"ff",cls:3,title:"Flip-flops",key:"A flip-flop changes only on the rising edge of the clock. D copies its input, T toggles, JK can hold, set, reset or toggle.",
 reel:[
 {ms:7500,cap:"Latches change whenever enable is high, which is hard to control. A flip-flop changes only at one instant: the rising edge of the clock, when it goes from 0 to 1.",h:()=>TICK+R(1500,`<div class="tag">everything changes together</div>`)},
 {ms:10500,cap:"D flip-flop: at each tick, Q becomes whatever D is. Set D, then click CLK, the clock button.",h:()=>mnt("dff1",FFD("DFF","D",[1,0]))},
 {ms:10500,cap:"T flip-flop: the T stands for toggle. If T is 1 the output toggles at each tick, if T is 0 it holds. Perfect for counting. Set T to 1 and click the clock button CLK several times.",h:()=>mnt("tff1",FFD("TFF","T",[1,0]))},
 {ms:9500,cap:"JK flip-flop: J = 0, K = 0 holds. J = 0, K = 1 resets. J = 1, K = 0 sets. J = 1, K = 1 toggles.",h:()=>TTM(["J","K"],["Q next"],[[[0,0],["hold"]],[[0,1],["0 (reset)"]],[[1,0],["1 (set)"]],[[1,1],["toggle"]]],{d0:300,gap:450})},
 {ms:8500,cap:"Equations for the next value of Q, written Q⁺: D flip-flop Q⁺ = D. T flip-flop Q⁺ = T exclusive-OR Q. JK flip-flop Q⁺ = J Q′ + K′ Q.",h:()=>`<div class="eq mono">${R(200,`D: Q⁺ = D`)}${R(1500,`T: Q⁺ = T ⊕ Q`)}${R(2800,`JK: Q⁺ = JQ${P} + K${P}Q`)}</div>`}
 ],
 qs:[
 {type:"mc",q:"A flip-flop changes its output when...",opts:["the clock rises from 0 to 1","any input changes","the clock is high","the clock is low"],a:0,why:"Edge triggered: only at the rising edge."},
 {type:"mc",q:"D flip-flop, D = 1, Q was 0. After one tick Q is...",opts:["1","0","It toggles","Invalid"],a:0,why:"Q⁺ = D."},
 {type:"mc",q:"T flip-flop with T = 1 and Q = 1. After one tick Q is...",opts:["0","1","Invalid","Unchanged"],a:0,why:"T = 1 toggles the output."},
 {type:"mc",q:"JK flip-flop with J = 1 and K = 1 at a tick does what?",opts:["Toggles","Holds","Resets","Sets"],a:0,why:"J = K = 1 toggles; this is what the SR latch could not do."},
 {type:"tt",q:"JK flip-flop: fill in the next value Q⁺ from J, K and the present Q.",vars:["J","K","Q"],out:"Q⁺",fn:(j,k,q)=>(j&&!q)||(!k&&q),why:"Q⁺ = JQ′ + K′Q: set when J = 1 and Q = 0, keep when K = 0 and Q = 1."},
 {type:"build",q:"Build a T flip-flop from a D flip-flop and an XOR gate: D = T xor Q.",vars:["T"],clock:true,outs:["Q"],steps:[{s:{T:1},c:1,exp:{Q:1}},{c:1,exp:{Q:0}},{s:{T:0},c:1,exp:{Q:0}},{s:{T:1},c:1,exp:{Q:1}},{s:{T:0},c:1,exp:{Q:1}}],allowed:["DFF","XOR"],opt:2,why:"Feed Q back: D = T ⊕ Q toggles when T = 1 and holds when T = 0."}
 ]},

{id:"reg",cls:3,title:"Registers & counters",key:"A register is a row of D flip-flops with a shared clock that stores a binary word. A shift register passes bits along; a counter chains T flip-flops.",
 reel:[
 {ms:7000,cap:"One flip-flop stores one bit. Put n of them side by side with the same clock and you have an n-bit register that stores a whole word.",h:()=>`<div style="display:flex;gap:8px;justify-content:center">${["1","0","1","1"].map((b,i)=>R(200+i*400,`<div class="bit ${b=="1"?'on':''}">${b}</div>`)).join("")}</div>${R(2200,`<div class="tag" style="margin-top:10px">4-bit register = 4 D flip-flops</div>`)}`},
 {ms:10000,cap:"Load: at each tick all D inputs are copied into the flip-flops at the same time. Between ticks the stored word does not change. Set D1 and D0, then click CLK.",h:()=>mnt("reg1",REG2())},
 {ms:11000,cap:"Shift register: connect each flip-flop's Q to the next one's D. Every tick moves the bits one place along. Keep clicking CLK.",h:()=>mnt("sh1",SHIFT())},
 {ms:11000,cap:"Counter: bit 0 toggles at every tick, bit 1 toggles when bit 0 is 1. It counts 00, 01, 10, 11, then back to 00. Click CLK.",h:()=>mnt("ct1",CNT())},
 {ms:7500,cap:"An n-bit counter has 2 to the power n states. A mod-N counter is forced back to zero after N counts.",h:()=>`<div class="eq mono">${R(200,`states = 2<sup>n</sup>`)}</div>${R(1600,`<div class="tag">3 bits → 8 states</div> <div class="tag">4 bits → 16 states</div>`)}`}
 ],
 qs:[
 {type:"num",q:"How many flip-flops does an 8-bit register need?",a:["8"],ph:"number",why:"One flip-flop per bit."},
 {type:"num",q:"How many different states does a 3-bit counter have?",a:["8"],ph:"number",why:"2³ = 8."},
 {type:"mc",q:"What does one clock tick do in a shift register?",opts:["Moves every bit one place along","Clears all the bits","Adds 1","Copies D into every flip-flop"],a:0,why:"Each flip-flop copies its neighbour's output."},
 {type:"mc",q:"A 4-bit shift register holds 0101 and shifts right, with 0 entering. New value?",opts:["0010","1010","0101","1000"],a:0,why:"Every bit moves one place right: 0101 becomes 0010."},
 {type:"build",q:"Build a 3-bit shift register: DIN into Q0, then Q0 into Q1, then Q1 into Q2.",vars:["DIN"],clock:true,outs:["Q0","Q1","Q2"],steps:[{s:{DIN:1},c:1,exp:{Q0:1,Q1:0,Q2:0}},{s:{DIN:0},c:1,exp:{Q0:0,Q1:1,Q2:0}},{c:1,exp:{Q0:0,Q1:0,Q2:1}},{c:1,exp:{Q0:0,Q1:0,Q2:0}}],allowed:["DFF"],opt:3,why:"Three D flip-flops in a chain, all on the same clock."},
 {type:"build",q:"Build a 2-bit counter with enable EN: Q1 Q0 counts 00, 01, 10, 11 on each tick.",vars:["EN"],clock:true,outs:["Q1","Q0"],steps:[{s:{EN:1},c:1,exp:{Q1:0,Q0:1}},{c:1,exp:{Q1:1,Q0:0}},{c:1,exp:{Q1:1,Q0:1}},{c:1,exp:{Q1:0,Q0:0}},{s:{EN:0},c:1,exp:{Q1:0,Q0:0}},{s:{EN:1},c:1,exp:{Q1:0,Q0:1}}],allowed:["TFF","AND"],opt:3,why:"T0 = EN, T1 = EN · Q0."}
 ]},

{id:"mem",cls:3,title:"Memory",key:"A memory cell is a flip-flop that either loads a new bit or keeps its old one. RAM is a grid of cells; a decoder picks one word. n address lines give 2^n words.",
 reel:[
 {ms:7000,cap:"Memory is stored bits. One cell is a D flip-flop plus a control that decides when to load a new value and when to keep the old one.",h:()=>`<div class="eq mono">${R(200,`cell = <b>flip-flop</b> + <b>load control</b>`)}</div>`},
 {ms:13000,cap:"The load control is a switch. If Load is 1 the cell takes in the new bit D at the tick. If Load is 0 it feeds Q back into itself and keeps its value. That is a 2-to-1 multiplexer in front of the flip-flop. Try it.",h:()=>mnt("cell1",CELL())},
 {ms:8500,cap:"Random access memory, or RAM, stacks many words. The address goes into a decoder that selects exactly one word. A read or write control says whether to output the word or load a new one.",h:()=>`<div class="eq mono">${R(200,`address → <b>decoder</b> → one word selected`)}</div>${R(1800,`<div class="tag">read: word → data out</div> <div class="tag">write: data in → word</div>`)}`},
 {ms:8500,cap:"Size rule: n address lines select 2 to the power n words. 4 address lines and 8-bit words give 16 words of 8 bits, 128 bits in total.",h:()=>`<div class="eq mono">${R(200,`words = 2<sup>n</sup>`)}${R(1500,`bits = words × width`)}</div>${R(2800,`<div class="tag">4 lines, 8-bit → 16 × 8 = 128 bits</div>`)}`},
 {ms:7500,cap:"RAM forgets when power is off. Read-only memory, or ROM, keeps fixed data and holds start-up instructions: it is a decoder feeding OR gates, exactly the pieces from Class 2.",h:()=>`<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">${R(200,`<div class="tag">RAM: read and write, volatile</div>`)}${R(1300,`<div class="tag">ROM: decoder + OR gates, fixed</div>`)}</div>`}
 ],
 qs:[
 {type:"num",q:"How many words can 10 address lines select?",a:["1024"],ph:"number",why:"2¹⁰ = 1024."},
 {type:"num",q:"A memory has 16 words. How many address lines does it need?",a:["4"],ph:"number",why:"2⁴ = 16."},
 {type:"num",q:"How many bits are stored in a memory of 16 words of 8 bits?",a:["128"],ph:"number",why:"16 × 8 = 128."},
 {type:"mc",q:"Which part selects one word in a RAM?",opts:["An address decoder","An adder","A shift register","An XOR gate"],a:0,why:"The decoder turns the address into one active word line."},
 {type:"mc",q:"Which memory keeps its data when the power is off?",opts:["ROM","RAM","Both lose it","Neither"],a:0,why:"ROM holds fixed data; RAM is volatile."},
 {type:"build",q:"Build a 1-bit memory cell: at each tick Q loads D when LD = 1, otherwise Q keeps its value.",vars:["D","LD"],clock:true,outs:["Q"],steps:[{s:{D:1,LD:1},c:1,exp:{Q:1}},{s:{D:0,LD:0},c:1,exp:{Q:1}},{s:{D:0,LD:1},c:1,exp:{Q:0}},{s:{D:1,LD:0},c:1,exp:{Q:0}}],allowed:["DFF","AND","OR","NOT"],opt:5,why:"A 2-to-1 mux (LD chooses D or the old Q) feeding a D flip-flop."}
 ]}
);
