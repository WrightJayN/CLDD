# CMP1005 CLDD: 3 Interactive Games + 3 Video Storyboards (Draft)

Source: all 25 `.md` files from the four zips (extracted to `CLDD/extracted/`). Every example, number and rule below comes from those notes.

## The idea that ties everything together

Your notes already contain a spine. `Logic_Gates_wk4`, `lec-2` and `Combinational_Circuits_wk6` all give the same **6-step design procedure**:

> **1** Analyse the problem → **2** Name inputs/outputs → **3** Truth table → **4** SOP / minterms → **5** Simplify (algebra or K-map) → **6** Draw the circuit

Number systems feed it (the adder), and sequential logic and memory reuse it (K-maps for flip-flop inputs, a decoder + OR gates for ROM). Students struggle because the units feel like separate topics. So every game and video below shows the **same pipeline**, and each one lights up a different part of it.

| Unit (outcome) | Game 1 Spec2Silicon | Game 2 Adder Ascent | Game 3 Tick-Tock Lab |
|---|---|---|---|
| 1 Number systems (1.1–1.7) | – | ★★★ | ★ (state codes, addresses) |
| 2 Boolean algebra, gates, K-maps (2.1–2.9) | ★★★ | ★★ | ★★ |
| 3 Combinational design, universal gates, adders, decoders, MUX (3.1–3.9) | ★★★ | ★★★ | ★★ |
| 4 Sequential logic, counters, registers (4.1–4.4) | – | – | ★★★ |
| 5 Memory, RAM/ROM (5.1–5.3) | – | – | ★★★ |

**Shared hooks across all three games:**
- **Parts Bin.** Whatever you build is saved and reusable (a full adder from Game 2 shows up as a part in Game 1's boss level, and a counter from Game 3 drives a ROM).
- **Trace-back.** A wrong answer at stage 3 isn't flagged at stage 3. It shows up as a failing test bench at stage 6, and you click the failing row to walk backwards to the cause. This teaches the "dots" better than a red X.
- **Cost meter.** Gates used, inputs per gate and "power" are scored. Simplification becomes a way to win, not a chore (matches lec-2: "simpler circuits are cheaper, use less power, run faster").
- **Misconception traps.** Each level hides one common error taken from your own notes (listed per game).

---

## GAME 1: **Spec2Silicon** (scenario → complete design)

**Pitch:** You're a junior chip designer. Clients email you plain-English problems. You ship a working, minimal circuit. It's the 6-step procedure as a game board.

**Format:** Browser game, single player, 10–15 min per level. Optional "class mode" where the teacher projects a scenario and teams race.

**Core loop (one level = one client):**
1. **Client brief** (a short story). The student highlights the *inputs* and *outputs* in the text (steps 1–2). Wrong highlights gently bounce.
2. **Truth-table grid.** Rows appear for 2ⁿ combinations, and the student sets the outputs. A mini-simulator lets them flip switches on a virtual "client demo" to check the table against the story.
3. **Minterm picker.** Tap the 1-rows to build Σm(…) and the SOP expression builds itself as tiles (A′BC, AB′C …).
4. **Shrink it.** Choose the tool: **Algebra** (drag rule cards such as A+A′=1, absorption, DeMorgan onto the line to rewrite it) or **K-Map** (draw loops, with wrap-around, don't-cares and power-of-2 enforcement). Both tools update the same live expression, so students see they are two views of one idea.
5. **Wire it.** Drag gates onto the board. Optional **Universal Mode** (convert to NAND-only or NOR-only, with bubble-pair tricks from `UniGates.md`).
6. **Test bench.** The client runs all input combinations against the circuit. Green = ship. Red = trace-back.

**Level ladder (all from your notes):**

| Level | Client scenario | Skill spotlight | Trap |
|---|---|---|---|
| 1 | "Which gate?" Identify 7 gates from symbols and truth tables (Tutorial 4) | gates, XOR/XNOR | XNOR vs XOR bubble |
| 2 | **Circuit reading:** given a circuit, write Y; given Y, draw it (Tutorial 4 part 2, Worksheet 4) | analysis ↔ synthesis | missing NOT on one input |
| 3 | **Bank alarm:** 3 sensors, alarm if ≥2 fire (wk6) → F = AB+BC+AC | full procedure, 3-var K-map | grouping only pairs you see, not all 3 |
| 4 | **Octal remainder ÷4** (wk6) → A = y, B = z; x is unused | simplification can delete an input entirely | students over-build; scoring rewards a wire-only solution |
| 5 | **Octal 1,2,4,5,6 detector** (lec-2) → R = B′C + AB′ + BC′ | algebra vs K-map comparison | two valid minimal answers exist (lec-3 Example 2) |
| 6 | **Range detector 2–9** on 4 bits (K-Map notes) → A′C + A′B + AB′C′ | 4-var K-map, quads, pairs | missing the wrap-around/corner group |
| 7 | **Don't-care level:** a vending machine where some input codes never occur | d-cells (F = B′C′, F = A examples) | treating every d as 1 |
| 8 | **NAND-only / NOR-only build** of (A+B)C′ (lec-3: 5 NANDs) and a NAND-NAND SOP | universal gates | forgetting the double inversion |
| 9 | **Decoder & MUX:** implement F = Σ(1,3,5,6) with a 4:1 MUX (I₀=0, I₁=1, I₂=A, I₃=A′) and Σ(1,2,4,7)/Σ(3,5,6,7) with a 3→8 decoder + OR | block-level design | decoder outputs ≠ the simplified form |
| 10 | **Boss: "The Class_HW Chip".** The 3-in/4-out circuit (W=AB+AC, X=AB′+A′B+BC′, Y=B⊕C, Z=C′) is delivered *with no spec*. The student reverse-engineers it, then re-designs it cheaper. | everything | Z = A′C′+AC′ collapses to C′ |

**Why it connects the dots:** the same worksheet problem appears four times: as a story, a table, an expression and a picture. Students stop asking "is this a K-map question or a gates question?"

**Scoring:** ship it (50 pts) + minimal gate count (up to 30) + no hints used (10) + trace-back fixed in one try (10). Stars unlock "Hard mode" where the brief is ambiguous and students must ask the client a clarifying question (multiple choice) before they can start.

---

## GAME 2: **Adder Ascent** (number systems → arithmetic hardware)

**Pitch:** A tower with 4 floors. You can only go up by doing arithmetic the way a computer does, and by floor 3 you build the machine that does it for you. This bridges Unit 1 → Unit 3, the gap most students never see.

**Format:** Mobile-friendly arcade/puzzle, 3–5 min micro-rounds, endless-practice mode for quizzes.

**Floor 1: Base Camp (representation).** Rapid-fire "bit-flipper" toggles:
- Tap bit-switches (128 64 32 16 8 4 2 1) to hit a target decimal (sum-of-weights method).
- Swipe-to-group bits into 3s (octal) or 4s (hex) to convert directly, with the 8-4-2-1 table as a tap-to-reveal help.
- Fractions mini-round: ×2 repeated-multiplication conveyor (0.45 → 0.011 …).
- *Trap cards:* "$10110111_2$" vs "$10110111_{16}$", with base subscripts mattering.

**Floor 2: The Carry Cave (arithmetic in any base).** Column addition where the *carry* is a physical token you drop into the next column. Same game mode in base 2, 8, 10, 16 ("arithmetic is the same regardless of the base"). Rule shown live: *if sum ≥ base, subtract base, write it, carry 1.*

**Floor 3: The Mirror Maze (negatives).**
- Mirror = complement. Students flip bits (1's C), then add 1 (2's C).
- Challenge: subtract using only addition. The classic $11010100_2 − 01011101_2$ → flip, +1, add, **discard** the overflow → $01110111_2$.
- Contrast room: the same problem in 1's complement, where the overflow **wraps around** instead of being discarded. Two zeros (+0 and −0) appear as ghosts in sign-magnitude and 1's C but not in 2's C, and students hunt the ghost.
- Also r's / (r−1)'s complements in decimal (9's, 10's) and hex (15's, 16's) from Worksheet 2.

**Floor 4: The Foundry (build the adder).** Now *you* have to automate Floor 2.
1. **Half adder:** 4-row truth table → S = X⊕Y, C = XY → drop in an XOR and an AND.
2. **Full adder:** 8-row table, Sum = x⊕y⊕c, Carry = xy+xc+yc. Build from two half adders + OR.
3. **Ripple chain:** chain full adders into a 4-bit parallel adder, and watch the carry ripple (animated bit by bit).
4. **Subtractor twist:** add XOR gates to invert B and set Cin=1, and the same adder now subtracts. This is *why* 2's complement exists, and the payoff of Floor 3.
5. **Boss:** "Overflow Dragon." The student predicts which additions overflow on 4 bits and sees it in the hardware.

**Cross-link:** every Floor 2 problem can be sent to "Replay in hardware" to watch a chain of full adders do the same sum, with the same carries lighting up in the same columns.

**Scoring/progression:** streak multiplier, daily 10-question run keyed to the Quiz 1 outcomes (6%).

**Traps from the notes:** discard vs wrap-around overflow; forgetting the +1; sign-bit confusion in sign-magnitude; 2⁷ = 128 magnitudes for 8-bit sign-magnitude.

---

## GAME 3: **Tick-Tock Lab** (sequential logic + memory)

**Pitch:** A lab where circuits remember. You are given a behaviour, you design the state machine, and finally you assemble a tiny working computer part: a counter driving a ROM.

**Format:** Designer sandbox with guided missions; works for individual or pair programming-style play.

**Mission 1: "Why can't it remember?"** Wire a combinational circuit; it forgets instantly. Then replace a gate with an SR latch (NOR) and see it hold. The student discovers the S=R=1 forbidden state by trying it, then meets JK (toggle) and D/T.

**Mission 2: "Flip-Flop Zoo" (excitation).** Match behaviour to flip-flop type. A drag-and-drop transition table (Qₙ→Qₙ₊₁ → J,K with X don't-cares) is auto-checked.

**Mission 3: Sync vs Async.** Two ripple-counters race: asynchronous (flip-flops tick in a delayed cascade, with glitches on the scope) vs synchronous (shared clock, clean). Students can feel the trade-off the notes describe.

**Mission 4: Counter foundry (the 6-step procedure again, now with a state diagram).**
1. Draw the state diagram (draggable nodes).
2. Fill the JK transition table.
3. Fill the state table with present state, next state and excitation inputs.
4. **Hand over to K-Maps** (reuse Game 1's tool, including don't-cares for unused states).
5. Wire and run.

Levels (from Tutorial 5 and the sequential notes):
- 2-bit up/down counter with control D → J_B=K_B=1, J_A=K_A=D⊕B
- 2-bit down counter with enable x
- 2-bit bidirectional counter with Enable E and direction x
- Mod-10 counter with SR flip-flops (states 10–15 are don't-cares)
- **Custom "KB" flip-flop** counting 0→1→2→3→5→7→0 (4 and 6 are don't-cares): students must read a *new* transition table rather than apply memorised JK rules.

**Mission 5: Registers.** A shift-right register with a puzzle: given the starting byte and the input stream, predict the register after each pulse, then run the clock to check. Parallel-load mode adds CP (load) and OE (output enable); the student must get the bus to show the right value.

**Mission 6: Memory Vault.**
- Build a 1-bit **binary cell** (Select, R/W, Input, Output) and tile them into a 4×4 array with a 2→4 decoder and Enable (RAM).
- Build a **ROM** as decoder + OR gates: connect minterm lines for F₁ = Σm(0,1,4,5,6,7), F₂ = Σm(0,1,2,3), F₃ = Σm(3,4,5,6,7) (Tutorial 5 Q8).
- Capacity quiz: 8 MB ROM with 8-bit words → 2²³ words → 23 address lines.
- Reveal: "ROM is just Game 1's decoder + OR gates, and RAM is just Game 3's flip-flops."

**Final Boss: "Traffic Light Controller."** A counter (Mission 4) steps through states and a ROM (Mission 6) decodes each state into the light outputs. It uses a K-map, a counter, a decoder and a ROM, so every unit is in one chip.

**Traps from the notes:** S=R=1; J=K=1 means toggle (not hold); unused states left as 0 rather than X; address-line count (2ᵏ words needs k lines); the shift-register exercise below.

---

## Possible issues in the source notes (worth fixing before building content)

1. **`memory_study_notes.md`, shift-right trace.** Starting at `11011011`, shifting in the stream `11011101` from the *left*, the correct sequence is `11011011 → 11101101 → 01110110 → 10111011 → 11011101 → 11101110 → 01110111`. The notes list the inputs as 1,1,0,1,1,1 (the actual bits entering are 1,0,1,1,1,0, i.e. the stream read from its right end) and give the last state as `01110101` (should be `01110111`). Game 3 Mission 5 should use the corrected values.
2. **`lec-1.md`, 1's complement example for 70 − 6.** The slide uses `11000110` for 70. 70 is `01000110`. The note already flags this, so I'd use `01000110` in any game.
3. **`lec-3.md`, don't-care example (b).** F = ABC + AB′C′ + d(ABC′ + AB′C) simplifies to **A** (the handout's "A′" is flagged as a typo in the note).
4. **`Work_Sheet3.md` / `Work_Sheet4.md`** have their footers swapped (flagged in the files). Harmless, but game content should use the titles.
5. **`lec-1.md`:** the sign-magnitude range line says "2⁷ = 128 combinations"; the full 8-bit sign-magnitude range is −127 to +127.

---

# VIDEO STORYBOARDS

Three formats, each aimed at a different moment in a student's week. All three use a consistent visual language so students learn to *read* the diagrams: **inputs = blue, outputs = orange, active signal (1) glows green, carry/state = purple**, and K-map loops are always drawn in the same colours.

---

## STORYBOARD 1: "Zero-to-Circuit in 7 Minutes" (worked-problem walkthrough)

**Format:** Tablet/whiteboard-style screencast, 6–8 min, one design problem per video, exact same chapter structure every time so students know where they are. Chapter bar at the bottom lights up the 6 steps.
**Episode shown:** the Bank Alarm (wk6) → F = AB + BC + AC.
**Audience moment:** the night before the tutorial or the lecture test (interpreting problems and designing combinational circuits).

| # | Time | Visual | Narration / on-screen text | Notes |
|---|---|---|---|---|
| 1 | 0:00–0:20 | Bank vault door, three motion sensors glowing in a corridor. A single sensor trips: a cat. Alarm blares. "False alarm" stamp. | "One sensor, one cat, one very expensive false alarm. The bank wants the alarm to trigger only if **at least two** sensors fire." | Cold-open hook with a story. |
| 2 | 0:20–0:50 | Chapter bar appears with 6 steps. Step 1 glows. The sentence is highlighted: "at least two." | "Step 1: analyse. Three inputs, one output. Step 2: name them A, B, C and F." | Pause card: "What would you ask the bank?" |
| 3 | 0:50–1:50 | 8-row truth table fills row by row, with the 3 sensors drawn as dots in each row so you can *see* which fire. Rows with ≥2 dots flip to 1 and glow. | "2³ is 8 rows. Count the glowing dots in each row. Two or more, F is 1." | Link the picture to the table, not just digits. |
| 4 | 1:50–2:30 | Minterm tiles slide out of the 1-rows: A′BC, AB′C, ABC′, ABC. They snap together with OR symbols. | "Step 4: each 1-row becomes a product term. OR them together. That's our SOP." | Zero 1-rows are ignored. |
| 5 | 2:30–4:30 | **Split screen.** Left: algebra, with each rule card (A + A′ = 1, absorption) flying in as each line rewrites. Right: 3-variable K-map with loops forming at the same moment. A timer shows algebra took 9 lines, the K-map 3 loops. Both land on **AB + BC + AC**. | "Two roads, same destination. Algebra works but is long; the K-map lets your eyes do the grouping." | Core "connect the dots" scene: shows the two methods are the same thing. |
| 6 | 4:30–5:00 | Highlight wrap-around and "overlap is allowed." Quick wrong example: someone loops only two pairs and misses the 7-cell sharing. | "Common mistake: leaving a 1 un-looped, or looping three cells. Groups come in 1, 2, 4, 8." | Misconception beat. |
| 7 | 5:00–5:40 | Circuit builds on screen: 3 AND gates → 1 OR gate. Then the **test bench**: all 8 sensor patterns run; the alarm light matches the table. | "Step 6: draw it. Then prove it. Eight inputs, eight matching outputs." | Verification scene is non-negotiable. |
| 8 | 5:40–6:20 | Bonus: swap each gate for NAND, bubble pairs cancel, and the circuit becomes all-NAND. | "Bonus: one gate type is cheaper to make. NAND-NAND does the same job." | Teases Game 1 Level 8 / universal gates. |
| 9 | 6:20–7:00 | Recap card (6 steps), then "Your turn": the octal ÷4 remainder problem with its 3-input table showing, and 10 seconds of silence. | "Try this one. Hint: one of the inputs doesn't matter at all." | Answer is A = y, B = z. Links to the next episode. |

---

## STORYBOARD 2: "One Bit's Journey" (story-driven explainer that links all five units)

**Format:** Animated narrative, 4–5 min. A character (a single bit named **Bit**) travels through a computer. Each location is one unit of the course. Light humour, no heavy maths on screen.
**Audience moment:** Week 1 onboarding and exam-prep week. It answers "why am I learning all this?" and lets students see the big picture before and after the detail.

| # | Time | Visual | Narration / on-screen text | Unit |
|---|---|---|---|---|
| 1 | 0:00–0:25 | A keyboard. A finger presses **5**. The digit shatters into four small bits: 0101. One bit, our hero, waves. | "You press 5. The computer doesn't know what a 5 is. It knows on and off." | Unit 1 |
| 2 | 0:25–0:55 | **Number Town.** Street signs in decimal, binary, octal, hex ("5 = 0101 = 5₈ = 5₁₆"). The 8-4-2-1 weights hang like street numbers. | "Same quantity, different languages. Computers speak base 2; people shorten it to hex." | Unit 1 |
| 3 | 0:55–1:35 | **Gate Gardens.** Bit meets the AND, OR and NOT gates as characters with simple personalities, with truth tables as their "rule signs." NAND and NOR appear in golden armour: "universal." | "Bit can't pass through unless the gate's rule says so. And with just NAND, you can build every other gate." | Unit 2 |
| 4 | 1:35–2:15 | **The Shrink Ray.** A messy tangle of 12 gates enters a machine labelled *Boolean algebra / K-map* and a clean 3-gate circuit comes out. | "Same behaviour, one quarter of the gates. Cheaper, cooler, faster." | Unit 2 |
| 5 | 2:15–3:05 | **The Adder Factory.** Bit (5) meets another bit-string (3). Half adders and full adders pass carries down an assembly line. Result 1000 lights up. A subtraction truck arrives and gets "mirrored" (2's complement) so the *same* factory handles it. | "Computers don't subtract. They add the mirror image." | Units 1 + 3 |
| 6 | 3:05–3:35 | **Decoder City / MUX Station.** A 3→8 decoder lights exactly one of 8 streetlamps; a MUX is a rail switch picking one of 4 tracks. | "Decoders point to one answer; multiplexers choose one source." | Unit 3 |
| 7 | 3:35–4:15 | **The Memory Hall.** Bit gets stuck in a flip-flop and *stays* after the clock ticks. A row of flip-flops becomes a register; a grid of registers becomes RAM; a wall that can only be read (decoder + OR gates) is ROM. | "The moment Bit stays put, the circuit has memory. That's the difference between a calculator and a computer." | Units 4 + 5 |
| 8 | 4:15–4:45 | Bit is shown on a screen as a **5** again. Pull back: every location is a Lego-style block on one board, labelled with the 5 unit names. | "Number systems, logic, circuits, memory. Every unit was one stop on Bit's trip." | Recap |
| 9 | 4:45–5:00 | End card with the course map and a "start with Game 2" prompt. | – | Call to action |

---

## STORYBOARD 3: "Bug Hunt" (60-second shorts series, 9:16 vertical)

**Format:** 45–60 s vertical shorts, one idea each. They are *mistake-first*: the video opens on a wrong answer that students are likely to have written, and the detective ("the Debugger") traces it back through the pipeline. Series built from the traps in the notes, and designed to be shared in class chat groups.
**Audience moment:** quick revision, commute viewing, or a warm-up before a lab.
**Template (every episode):** Hook (3 s) → wrong answer shown (7 s) → trace-back (25 s) → fix (15 s) → one-line rule + "next episode" (10 s).

**Example episode, "Why is my K-map answer too big?" (the missed wrap-around):**

| # | Time | Visual | Narration / on-screen text |
|---|---|---|---|
| 1 | 0:00–0:03 | Red stamp "WRONG" on a student's 4-variable K-map answer. The Debugger lowers his magnifying glass. | "This answer is correct. And still lost marks. Why?" |
| 2 | 0:03–0:10 | The 4×4 K-map with four 1s in the four corners, each circled alone. Expression shows four long product terms. | "Four loops, four big terms. It works, but it's not minimal." |
| 3 | 0:10–0:22 | Trace-back arrow runs from the expression back to the map. The map visually folds into a donut (torus) and the four corners meet in the middle. | "The edges of a K-map wrap. The top meets the bottom, left meets right." |
| 4 | 0:22–0:35 | One quad loop encloses all four corners. B′ and D′ remain constant; A and C change and vanish. | "One loop, four cells, two variables eliminated. The answer shrinks to B′D′." |
| 5 | 0:35–0:50 | Side-by-side gate counts: before (4 ANDs + OR) vs after (a single AND gate). | "Five gates became one." |
| 6 | 0:50–0:60 | Rule card: "Groups: 1, 2, 4, 8 cells. No zeros. No diagonals. Wrap around." Next-episode teaser. | "Next: why 1's complement has two zeros." |

(Check: corner cells m0, m2, m8, m10 → A and C change, B′D′ stay constant ✓.)

**Episode bank (each one is a trap from your notes):**
1. Missed wrap-around (above)
2. "I treated every don't-care as 1" (d-cells; lec-3 examples)
3. Two valid minimal answers? (lec-3 Example 2: x′y + xy′ + xz vs + yz)
4. 1's complement vs 2's complement: wrap the overflow, or throw it away?
5. Why 1's complement has two zeros (and 2's doesn't)
6. S=R=1: the SR latch's forbidden state
7. J=K=1 doesn't "hold", it toggles
8. XOR vs XNOR, the bubble that flips everything
9. Why NAND alone is enough (build NOT, AND, OR)
10. 8 MB ROM: how many address lines? (23: not 8, not 8 million)
11. The shift register that doesn't shift how you think (the corrected trace above)

---

## Suggested next steps (pick whichever you want built first)

- **Playable prototype of Game 1 Levels 3–6** (truth table → K-map → circuit, the best pitch for the whole course).
- **Game 2 Floor 3–4** (2's complement → adder), the cleanest bridge between Units 1 and 3.
- **Storyboard 1 as a script + slide set** for a first pilot video.
