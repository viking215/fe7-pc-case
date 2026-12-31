# Fasteners, wiring, assembly

[По-русски](ASSEMBLY.ru.md) · [Parts](PARTS.md) · [What still has to be measured](MEASUREMENTS.md)

On the 3D page see "Fasteners", "Wiring" and "Assembly".
Marks: **s** = from a specification or manual, **p** = from photos, **e** = suggestion or estimate, check it on a mock-up.

Sides: **front** is the cooler and PSU side with the slotted cover. **Rear** is the motherboard tray side with the solid cover; on the desk it faces the user. **Left** and **right** are as seen from the front: the power key is on the left end, the GPU and motherboard ports are on the right.

**Mains voltage.** Inside the case there is no mains wiring except the PSU itself, and the PSU must never be opened. Unplug the cord before you work on the case. The metal case must be earthed: see "Power and the rest".

## Fasteners

Torx outside (M2.5 T8, M3 T10, M4 T20), cross or the same Torx inside. Standards and quantities are in [PARTS.md](PARTS.md).

| Joint | Screws | Into | Notes |
|---|---|---|---|
| Frame posts to shelf | 4 × M4×20 from outside, 2 per side, Ø7 head counterbored | ends of the shelf, through its tenons | e; the 46×3 tenons sit in the post grooves and line up the posts; assemble on a flat plate, medium threadlocker, 2 N·m; do not paint or anodise the frame |
| Frame top | 4 × M3×20 from the ends, heads counterbored: 2 left under the panel, 2 right at the ports | through the posts into the ends of the top | e; sits between the posts; must come off to insert the card |
| GPU at the ports | the 4 original screws of the removed bracket, countersunk, from outside | through the 1.2 mm wall of the right post into the card | position measured on 2026-12-29, not very accurately; thread and length are assumptions: measure on the card; thin wall: crosswise, 0.3 N·m |
| GPU far end | 2 × M3×5 | through the black end bracket, slotted holes 3.4×5 | measured 2026-12-29: the original screw is M3, Torx T4, ≈3.5 mm under the head, plus 1.5 mm for the bracket |
| GPU end bracket, 1.5 mm steel | 2 × M3×8, slotted holes 3.4×6 | shelf | e; the card rests on rubber, the screws only stop it from sliding |
| K33UF-BK riser slot | 2 × M3×8 from the front | 2 bosses under the shelf | e; holes from the manufacturer's STEP; fasten after the card; the boss height follows from 14.1 mm between the card body and the end of its contacts (measured 2026-12-29) |
| Motherboard | 4 × M3×6 | 6.5 mm standoffs in the tray | holes s, Mini-ITX 2.0; at least 6.35 mm (s); standoffs are pressed into the tray |
| Tray, 1.5 mm steel | 3 × M3×6 from below, 2 × M3×8 countersunk at the top | floor and shelf lugs | e; the lower threads are cut straight into the sheet: a nut would be in the way of the board |
| Floor | from the sides through the posts: right 2 × M3×10, left 2 × M3×8, countersunk | 2.1 mm walls of the floor | e; plus 3 tray screws; few turns, do not overtighten. The left ones are hidden by the end panel |
| PSU | 4 × 6-32×6 countersunk, from below | through the floor into the PSU, pattern 113×51.5 | pattern s, Intel 613768; the unit sits in a 1 mm recess. The left foot covers the two left screws |
| Feet | 4 × M4×10 from below, 2 per foot, 28 apart | foot, thread in the floor | e; do not use longer screws: on the left the PSU sits right behind the floor. 1.6–1.8 mm of thread: do not lift the case by its feet |
| Solid cover, user side | 3 magnets, no screws | left Ø6×3 on an M3×6 screw head in the frame, middle and right Ø10×2 on the steel tray | e; the screw head enters the cover pocket by 2.4 mm and stops it from sliding |
| Slotted cover, cooler side | 2 magnets Ø6×3, no screws | on the heads of two M3×6 screws in the frame | e; plain steel screws only |
| GPU side plates | no screws | 2 mm tenon on three edges in 2.2×3 grooves of left post and shelf, locked by the frame top | e; fit before the top, remove with the top off |
| End panel, 1.5 mm steel | 4 magnets Ø10×2, no screws | glued into the left post | e; flush in its recess to ≈0.2 mm; lift it with a fingernail at the slot at the bottom |
| Port plate behind the panel | 4 × M3×8 countersunk | left post | e; carries the power key and both USB ports, so plugging force goes into the frame, not the magnets |
| Power key holder, printed | 2 × M3×8 countersunk from the face | through the port plate into the holder, thread in plastic | e; gently; the MX switch snaps into the 14×14 cutout (s) |

Both covers have a tongue that goes ≈10 mm behind the floor rim: 1 mm thick on the slotted cover, 1.3 mm on the solid one. To fit: hold the cover 12–13 mm high, tilt the top ≈3 mm away, lower it behind the rim, press the top; the magnet pockets land on the screw heads. 1° of tilt is enough; in the model the rim allows up to ≈2.3° on the slotted cover and ≈3.5° on the solid one. To remove: pull at the slot in the middle of the top edge, then lift. If the magnets turn out too weak, drill the covers and screw them into the same frame threads (e): there are two for the slotted cover and only one, on the left, for the solid one.

### How the GPU is held

The PCI bracket comes off and the card is held by the same 4 screws, from outside, through the 1.2 mm wall of the right post, which has windows for the ports and for air (as on the Mugitya FE9). This only fits this card. Keep the bracket; removing it may affect your warranty (e).

1. On the bench remove the PCI bracket, 4 Torx screws. Take the two original screws out of the far end of the card, keep them too, and start two M3×5 through the end bracket in their place. Do not tighten: the slotted holes let the bracket settle on the shelf.
2. The card goes in from above, 1.2 mm to the left of its place, and slides right at the bottom: the ports stick out ≈0.9 mm (STEP) and enter the windows. The weight rests on rubber pads.
3. From outside the 4 original screws, crosswise, gently.
4. The riser slot, which has been hanging on its cable, is pushed up onto the contacts: 2 × M3×8.
5. End bracket to frame 2 × M3×8. Tighten the screws into the card last, through the window in the left end; the end panel goes on at the very end.
6. The frame top does not touch the end bracket: 16 mm above it, at least 4 mm at the sides.

To take the card out, lower the riser slot first: with the contacts in the slot it cannot slide sideways. The two screws on the far end can also be reached in the finished case: remove the end panel, behind it a 62×28 mm window faces the screws.

**Measure the card without its bracket before ordering the right post, to 0.1 mm:** [sheet 1](measure-1-gpu.en.png), view D. The screw positions and port heights were measured on 2026-12-29, though not precisely; the rest comes from LanOC photos (±1 mm). A hobbyist STEP model disagrees by 1–2 mm on the screws and ≈3.6 mm on the position of the ports across the card thickness:

| What | In the model |
|---|---|
| Pitch of the 4 screws, along the height × across the thickness | 81×27.7 mm (measured; 80×26 in the STEP) |
| Body bottom to lower screws; fan side to nearer screws | 4.5; 6.4 mm (measured) |
| Screws: thread, length, head | M2.5 countersunk Torx, 4 mm, Ø4.7: assumption |
| Port centres from the body bottom; from the fan side | 12.5 (HDMI), 34.5, 55.7, 76.9 (measured); 27.3 mm (photo, ≈23.7 in the STEP) |
| How far the ports stand out of the end | 0.86 mm (STEP) |
| Does the bracket hold the PCB or the heatsink? | Not according to the TechPowerUp teardown; make sure when you remove it. If it does, this mount will not work |

The middle of HDMI was measured 12.5 from the body bottom; a TechPowerUp photo of the end gave 12.4. Still not measured: the ports from the fan side (9i), how far they stand out, the air windows, and the PCI bracket screws themselves: thread, length, head. The power connector niche is at 141…161 mm from the port end and 9.9…31 from the fan side (measured 2026-12-29).

### Ports

The GPU ports sit in an 11.8 mm deep recess, the plug body goes into it. Plugs up to 23 mm wide clear the ends of the recess (the measuring sheet says 22, with some margin); the bridge above the ports leaves room for a body up to 22×13.4 mm (s, cable datasheets). The 1.2 mm wall is 0.2 thicker than the original bracket, so plugs go in that much less (e).

Opposite the motherboard ports the right post has an opening for the fixed MSI I/O shield: 158.75 × 44.45 mm per ATX 2.2 (s, fig. 4), corners R1. It runs from 2.6 mm beyond the board edge at the 8-pin connector to 156.1 mm from that edge, and up to 40.6 mm above the component side. The white field of the shield measures 157.6 × 43.2 mm in iXBT photos (p, ±0.3), leaving 0.4…0.8 mm around it. Behind the wall is a pocket for the shield flange, following the 2.54 mm keep-out around the opening from the same figure. The flange measures 162.3 × 48 mm (p, ±0.3) and stays inside the zone; it stands ≈0.7 mm out of the rear plane of the frame, with 0.5 mm to the floor wall and 1 mm to the solid cover (model).

**Opening and pocket are open towards the user side, there is no bridge at the rear:** by the standard the opening ends 3.8 mm below the component side, which would leave only 1.3 mm for a bridge. So the tray goes straight in, without a sideways move. On the user side the post edge has a 159 mm gap that shows the side of the solid cover. Next to the ports only the 14 × 8 mm front section carries the post: until the floor is screwed on, a force of ≈10 kg is enough to bend its lower end forwards or backwards (estimate from the CAD section).

### Motherboard

MSI MPG B850I Edge Ti WiFi. Plan dimensions follow the official render and iXBT photos taken straight from above (±0.3…1 mm), the I/O shield iXBT photos (±0.3), heights come from photos (±3), the low heatsink step from two photos (±1.5). Opening and pocket follow ATX 2.2, which the shield has to obey, so 18a–18f are only a cross-check. **Measure the heights (19a–19f) on a real board before buying the cooler and cutting the tray:** [sheet 3](measure-3-board.en.png), same numbers.

The AXP90-X47 only mounts with vertical fins here. The AM5 pattern is a 90×54 mm rectangle, the long side of the cooler mount runs along the fins (s, Thermalright drawing), and on this board it runs from the 8-pin connector to the PCIe slot (s, MSI manual p. 27). That suits the case: the fins are open downwards, to the floor slots, and upwards. The 4 heatpipes bend sideways, two each way: ≈5 mm to the RAM, and on the other side they hang over the low heatsink step at the ports. The step is ≈9 ±1.5 mm high (two TechPowerUp photos), the pipes are ≈11 mm above the board there: **the cooler should fit with ≈2 mm to spare**. No finished build with this pair was found, so measure the step before buying the cooler.

| What | In the model | Limit |
|---|---|---|
| 18e. Shield flange beyond the board edge | 2.5 mm (p) | 3.0: the floor wall follows. ATX puts the case panel no more than 2.1 from the board edge (s, fig. 4) |
| 18f. White field of the shield, without antenna sockets | 3.4 mm (p) | none, it sits in the opening; 4.6 to the outside of the post |
| 18a. Flange end beyond the board edge at the 8-pin connector | 4.5 mm (p) | 5.2: pocket end (ATX zone 5.16) |
| 18b. Flange length along the board | 162.3 mm (p): far end at 157.8 from the same edge | 160 from the board edge (ATX zone 158.67) |
| 18c, 18d. Flange width; how far below the back of the board | 48.0 and 4.2 mm (p): 42.2 above the component side | 43.5 above the component side (ATX zone 43.18); ≈6 below the back |
| **19a. Low heatsink step at the socket: height above the board** | 9 mm (calculated from photos, ±1.5) | **≈10, higher may touch the cooler heatpipes** |
| 19b. Strip between the low step and the tall part | 13 mm (±1.5), 30…37 mm from the board edge | the pipes end ≈0.7 mm before it, the fins pass over it at 17.6 |
| Socket-side edge of the low step (19a) to socket centre | 38 mm (render, ±1) | from 48 mm the cooler clears a step of any height up to ≈40 |
| Tall heatsink part from the board edge | 30 mm | ≈36 mm |
| 19c. M.2 heatsink above the board | 22 mm (p, ±3) | does not affect the metal; 4–11 mm to the riser loop now |
| 19d. M.2 heatsink edge to PCIe slot centre | 5.9 mm; 4.6 in an iXBT photo (p) | the riser plug is 7.1 thick: at 4.6 only ≈1 mm remains, test-fit it |
| 19e. CPU lid above the board | 7.6 mm; WikiChip says 7.98 ±0.6 | anything above 7.6 comes off the 2.6 mm between fan and cover |
| 19f. Back of the board: socket plate and power heatsink | up to 5 mm; ≈4 in an iXBT photo (p) | 9 mm over the tray cutout, then the solid cover; 6.5 elsewhere, then the tray |
| GPU: body bottom to the end of the PCIe contacts | 14.1 mm (measured 2026-12-29; 13.8 in the STEP) | sets the riser slot height: move the shelf bosses by the difference |
| GPU: body length without bracket | 241.5 mm (measured 2026-12-29; the specified 242 includes the bracket) | the slotted holes of the end bracket take ±1.3 mm |
| GPU: body height without contacts | 97.8 mm (measured 2026-12-29; 111.9 with contacts, specified 112) | the frame window leaves 2 mm around the card, 2.5 at the end bracket |
| Card retention hook next to the contacts | 12×10.8 mm (STEP) | the shelf slot for it is 14.7×4.2 |
| Latch of the plugged 8-pin beyond the board edge | 4.2 mm | 10 mm; a cutout in the floor lets you press it from below |

One SSD, PCIe 5.0, in the upper M.2 slot. Remove the film from its heatsink pad.

**A second SSD.** The lower slot is on the back of the board, behind the 92×27.5 cutout of the tray: take off the solid cover and insert the drive through the cutout (e). There is no airflow behind the solid cover: ≈100 °C at just 3 W without cooling. Close the cutout with an aluminium plate ≈108×42×0.5 on thermal tape and put a ≈4 mm thermal pad between plate and drive: ≈60 °C at 3 W, ≈80 at 5 W. There is only 1.1 mm between tray and cover: do not use a thicker plate. All temperatures are rough estimates, ±10 °C.

Torques (e): M2.5 0.3 N·m, M3 0.5, GPU to post 0.3, 6-32 into the PSU 0.6–0.8, M4 in the frame 2. The floor has only 2 mm of thread and the tray flange 1.5: M3 there 0.4, M4 in the floor 0.6.

## Airflow

No case fans. The stock fans of the cooler, PSU and GPU do the work. **The cooler fan is flipped: it pulls air through the fins and blows it out through the cover**, which came out cooler in the calculation.

- CPU cooler: air reaches the vertical fins through 15 floor slots (≈34 cm²) and through the cover slots around the cooler, about half each. On its way it takes the heat of RAM, M.2 and CPU power stages. It leaves through the slots opposite the cooler at ≈45 °C (calculated). The slots are 6.3 mm wide at 9.93 pitch, 63 % open.
- **Do not block the slots beside the fans:** air enters there. ≈2.6 mm between fans and cover, no spacers.
- The GPU breathes from the other side of the case. Only the half away from the ports is flow-through; the half with the ports exhausts through 4 windows in the post wall and through slots in the frame top and the post.
- The PSU takes air through the cover slots and blows down through the 103×54 floor cutout.
- Chipset and upper M.2 have their own small fan on the motherboard (Chipset fan in the BIOS). The riser loop hangs 4–11 mm in front of it and covers ≈1/4 of it: keep wires away.
- Cooler fan to CPU_FAN1, plugged in before the board goes into the case.

Calculated flow and temperatures (24 °C room, 88 W CPU), **not measured**. Differences between variants are good to ±2…4 °C, absolute numbers to ±8. The GPU was not part of the calculation. Nor was the fact that the fins are cooled slightly less well when the fan pulls air through them: the CPU may run a couple of degrees hotter. The table is for 5 mm cover slots; with 6.5 mm slots (the cover now has 6.3) the flipped fan gave 82 / 66 / 41.

| Cooler fan | CPU | RAM | Air at M.2 |
|---|---|---|---|
| stock, blowing onto the fins | 87 | 80 | 76 |
| **flipped, blowing out of the case** | 85 | 68 | 45 |
| stock + two 60×60×15 exhaust fans above it, slots in the shelf | 86 | 75 | 63 |
| flipped + two 60×60×15 intake fans above it | 84 | 69 | 35 |
| flipped + two 40×40×20 intake fans on the floor | 85 | 72 | 47 |

Extra fans do not help the CPU, so there are none. On the first run compare both fan orientations: 10 minutes under load, covers on, same fan speed.

## Power and the rest

| Cable | From → to | Path in the model | PSU cable |
|---|---|---|---|
| ATX 24 | PSU → left edge of the board | 245 mm | 300 mm |
| CPU 8 pin | PSU → in front of the RAM, over the cooler → down over the port shroud → CPU_PWR1 | 355 mm | 400 mm |
| 12V-2x6, flat | PSU → shelf window → pocket, quarter turn → flat above the card → 45° connector | 313 mm | 400 mm, spare length in the left pocket |
| Mains | external cord → from below into the floor cutout → PSU socket | under the case, under the arch of the right foot, to the wall | angled C13, cable to the right; **plug height ≤27 mm**, the table is ≈28 away; width up to 27 mm (e) |
| Power key | left end → JFP1, Power Switch (6 and 8) | ≈304 mm | 40 cm wire. No polarity. Diagram: [power-key.en.png](power-key.en.png) |

- Lengths follow the centre lines of the model; check cable stiffness on a mock-up.
- Push the 12V-2x6 plug in until it clicks. Only ≈5 mm of its cable stays straight, there is no more room above the card: bend it the flat way only, gently, see step 11.
- **Earthing.** The frame is earthed through the PSU housing and its 4 screws. Before the first power-on, with the cord in the PSU and its plug out of the wall, check continuity: earth pin of the plug to PSU housing, floor, frame, top, tray. Do not paint or anodise frame, top, floor and side plates: the case is earthed through them, and neither anodising nor powder coat conducts. On the painted parts leave the contact areas bare: threads, standoff ends, countersinks and the underside of the flange on the tray, the underside of the flange on the GPU end bracket, the back of the port plate. Then check every part except the painted end panel: magnets hold it and it is not earthed.
- Do not pinch the cord under a foot. Pull the plug from the wall before plugging or unplugging it at the PSU.
- If the card is not detected or the system hangs, set the slot to PCIe 4.0 in the BIOS: that is the first test of the riser.
- Wi-Fi antennas screw straight into the board. SATA and ARGB are not used.
- USB-C at the left end below the key goes to JUSBC1 (10 Gbit/s), USB-A (5 Gbit/s) to JUSB2. The port plate comes off together with its wires, the panel in front of it has none. The plate is earthed by its screws, so do not paint its back. The panel is painted and not earthed; there is no mains voltage near it. There is no audio jack.

The 28×20 mm window for the GPU plug has some margin; the plug itself, latch included, must be no larger than 27×19 mm (not measured). The cable is flat, the window edges are chamfered 1×45° and deburred. Do not pull it tight or press it against the edge.

## Sanding the case

The case is sanded as one assembly, before the hardware and the magnets go in (all e).

1. Assemble the frame (step 2). Lower the side plates onto the shelf, push them left until they stop, press them outwards and wedge them from inside. Fit the top flush with the posts (4 × M3×20) and the floor (countersunk: 2 × M3×10 on the right, 2 × M3×8 on the left). Leave out port plate, panel and magnets.
2. If a joint is off by more than ≈0.1 mm, loosen the M4 screws first, shift the post within its clearance and tighten again.
3. Large faces with a sanding block: the frame will not lie flat on a plate, the floor sticks out 8 mm on both sides and the shelf lugs 3 mm at the rear. Rest the frame on spacers over 8 mm high (drawing 010, note 6). The top face with the block or on a plate. Use long strokes that run across the joint, along the long side: P240, P320, P400. R2 edges and window bevel by hand with a soft pad. Remove the step only, 0.1–0.2 mm.
4. Keep off the panel recess, the grooves and the port windows. The post is thin next to the motherboard ports: the floor must be screwed on while sanding.
5. Sand printed covers separately: plastic wears faster than aluminium. The wall is only 1.5 mm at their rounded edges.
6. Do not take the frame joints apart again. Before the build take off the top, the side plates and the floor: the motherboard goes in without the floor, the card comes from above, the side plates go on after it (steps 3, 10 and 12). When the top goes back on, line it up with a finger before tightening.
7. Wash, blow out threads and grooves, dry: aluminium dust conducts. Then glue the magnets and fit the hardware.

## Assembly order

The same steps with moving parts are on the 3D page, "Assembly". Part numbers are in [PARTS.md](PARTS.md).

Before step 1, after sanding, glue in the magnets: 4 × Ø10×2 into the left post, 2 × Ø6×3 into the slotted cover, one Ø6×3 and 2 × Ø10×2 into the solid cover. Stick 2 rubber pads on each foot.

While the case is still empty, also try two parts in place:

- the port plate with the key holder, no cables yet, in the left post. It must drop into the recess by hand; if it catches, file the edge of the plate or the sides of the holder, up to 0.5 mm;
- the left foot on the floor, on its own M4×10 screws. The screw ends must not stick out into the PSU recess; if they do, shorten the screw or put a washer under the head. Then take the foot off again: it covers the PSU screws.

1. On the bench: CPU, SSD in the upper M.2 slot. RAM can be tested but comes out again until step 8. Board to tray 4 × M3×6. **Flip the cooler fan:** take off the two wire clips (s, manufacturer's photo), turn it over, clip it back. It must pull air through the fins and blow outwards, to the cover; air leaves on the side with the motor and frame struts. Cooler onto the board, fan to CPU_FAN1. **Plug in the 8-pin CPU cable now**, other end free.
2. Frame. If you sanded the case, the frame is already assembled: skip this step. Otherwise assemble it lying on a flat plate, slotted-cover side down. Push the shelf tenons into the post grooves until they stop, press the shelf against the post ledges. Start all four M4×20, then tighten to 2 N·m with medium threadlocker. Do not paint or anodise the frame: it is earthed through its joints.
3. Stand the frame up without floor and top. **Do not lift it by the lower end of the right post.** Move the tray with the board straight in from the user side; the I/O shield settles into the opening. Then 2 × M3×8 countersunk into the shelf lugs; the positions of these holes are checked earlier, before the tray is cut (drawing 009, note 11). **No floor yet:** the board cannot pass over its rim.
4. Floor from below: first 3 × M3×6 into the tray, only then from the sides 2 × M3×10 (right) and 2 × M3×8 (left). No feet yet: the left one covers PSU screws.
5. Riser: plug straight into the board slot, past the M.2 heatsink, cable loop down. **Do not fasten the slot yet**, let it hang below the shelf.
6. PSU: move it in raised by ≈20 mm, so that the socket and the switch clear the rim (they stick out ≈4 mm at the bottom), then lower it into the recess. From below 4 × 6-32×6. Plug the ATX 24 and 12V-2x6 cables into the PSU now.
7. Feet: 4 × M4×10. Turn the right one half a turn: both reach 2 mm under the posts and carry them directly.
8. On the bench assemble the port plate: switch with its wire into the holder, holder 2 × M3×8, keycap, USB-C 2 × M3×8, USB-A 2 × M2.5×16 through the 6 mm spacers. Pass the plugs through the left post and connect both USB cables, ATX 24 and the key wire while the RAM is out. Plate 4 × M3×8. Then the RAM: move the fan wire aside, bring the module in just above the floor rim, press until it clicks. Last the other end of the CPU cable into the PSU, over the RAM.
9. On the bench: remove the card's PCI bracket, keep its 4 screws. Take the two original screws (M3, Torx T4) out of the far end, keep them too, and put the end bracket in their place: start 2 × M3×5.
10. Pull the GPU plug up through the 28×20 window. Lay the pads. Lower the card from above, 1.2 mm to the left of its place; once it is down, slide it to the right, and the ports enter the windows of the wall. 4 original screws from outside, crosswise. Push the riser slot up onto the contacts, 2 × M3×8 from the front. End bracket 2 × M3×8, then tighten 2 × M3×5 through the window in the left end.
11. Twist the flat 12V-2x6 a quarter turn in the left pocket, lay it flat above the card, plug it in until it clicks. Bend it only the flat way and without tension: the plug gets ≈5 mm of straight cable, CableMod recommends 35 (s), there is no more room. Check that it is not pressed against the window edge.
12. Side plates: lower them from above, 3 mm to the right of their place, into the shelf groove, then slide them left into the post groove until they stop. They must sit exactly as they did for sanding: pressed outwards. The tenon has 0.2–0.4 mm of play in the grooves, so put 1–2 layers of thin tape on its inner side. Foam strip on the upper tenon. Check the GPU plug first: afterwards it is only reachable with the top off.
13. Lower the frame top between the posts, 4 × M3×20 from the ends. It locks the side plates. Screw 3 × M3×6 fully into the frame for the cover magnets, two at the front, one at the rear left. Mains cord from below. Check earth continuity. First power-on, check all fans.
14. Covers and end panel: see "Fasteners" for how they go on. Shift the panel in its recess until the key does not rub against the opening. Do not press the slotted cover hard: ≈2.6 mm to the fans.

To unplug the CPU cable in the finished case: remove the slotted cover, press the latch from below through the floor cutout and pull the plug towards you. To remove the PSU, take off the left foot first. To remove the floor: covers and end panel (it hides two floor screws), left foot, PSU, floor.

The order is verified by `checks/path.sh`: every rigid part follows its path without touching the parts already in place. The riser is the exception: the check treats it as rigid, in reality its cable bends. Cables, rubber and room for hands and tools are not checked.

## Model checks

The scripts in `checks/` open the 3D page in Chrome and print a report (in Russian).

- `checks/holes.sh`: 52 screws, and none marked `НЕТ` (no hole), `ВИСИТ` (hanging in the air) or `МАЛО` (too little thread). `ЩЕЛЬ 0.4` (gap) at the frame top is the seam, `ЩЕЛЬ 1.2` at the GPU end bracket is its slotted holes: both are fine. The tenon joints are not covered.
- `checks/path.sh`: exactly two lines, `5|riser × board` and `10|rslot × riser`. The riser is flexible, the check treats it as rigid. `checks/path.sh bad=1` is a control run with a wrong order and must find errors.
- `checks/clash.sh`: overlaps are expected only between a screw and its thread, a plug and its socket, the card contacts and the riser, wires in a bundle, and bodies of the same part. `board × cooler` must not appear.
- `python cad/make.py`: every sheet must end with `ошибок 0` (0 errors).
