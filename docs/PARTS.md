# Parts and components

[По-русски](PARTS.ru.md) · [Assembly](ASSEMBLY.md) · [What still has to be measured](MEASUREMENTS.md)

The numbers match the "Parts" mode of the 3D page. Front, rear, left and right are defined at the top of [ASSEMBLY](ASSEMBLY.md). Sizes are the bounding box of the part in the model, mm (W × H × D, bends included for sheet parts). Materials and processes are suggestions: nothing has been made yet.

## Which process for which part

| Process | Parts | Pieces |
|---|---|---|
| **CNC milling** | frame (1a, 1b, 1c); top (2); floor (3); GPU side plates (8) | 7 |
| **Laser cutting + bending** | motherboard tray (9); GPU end bracket (10) | 2 |
| **Laser cutting, flat** | end panel (7); port plate behind it (11) | 2 |
| **3D printing** | covers (5 and 6); feet (4); power key holder (18) | 5 |
| **Cut by hand** | pads under the GPU (12); rubber for the feet | 2 + 4 |

For a trial fit everything except the rubber can be printed, see "Printing a mock-up".

### Milled: aluminium AMg6 (Al-Mg6)

AMg6 is a Russian grade. The drawings also allow EN AW-5083, a similar alloy that is easier to find elsewhere. For anything else agree on a substitute with your shop; the threads and the thin walls are what matters.

| No. | Part | Qty | Size | Machining | Files |
|---|---|---|---|---|---|
| 1a | Frame, left post | 1 | 26×322×57 | Runs to the very top of the case. Outside: panel recess 1.6 deep with 4 magnet pockets Ø10.2×2.1, 2 holes Ø3.4 with Ø6 counterbore for the top screws, a port plate recess another 2.1 deep and a 20 mm fingernail slot at the bottom. Windows for the power key (34×16, with a 20.6×20.2 opening for the keycap in the middle), the USB ports and the GPU screws; pocket; threads. At the shelf joint a groove 46 +0.05, 3.2 deep, for the shelf tenon. At the top 2 grooves 2.2×3 for the side plate tenons, closed at the top, Ø2 cutter. **Make it only after measuring the GPU power plug and the USB cables** | drawing, STEP 011 |
| 1b | Frame, shelf | 1 | 293×38×60 with tenons | Card connector slot, which takes the riser socket, and 2 bosses for the riser board; GPU cable window 28×20 with 1×45° chamfers top and bottom; GPU window bevel 6×3.46 with two R24 corners; 2 grooves 2.2×3 for the side plate tenons. Tenons 45.94 −0.04 on both ends, 3 long, 287.3 between them. At the GPU ports the fillet is cut away inside, 5 mm cheeks remain. **Make it only after test-fitting the riser and measuring the GPU power plug** | drawing, STEP 012 |
| 1c | Frame, right post | 1 | 22×322×57 | Runs to the very top. Inside: a pocket 5 deep for the fixed I/O shield of the motherboard, sized to the flange zone of ATX 2.2 (7.8…173 along the post, up to 48.6 from the rear face), open at the rear. Outside: a 3 mm wall with the I/O opening 158.75 × 44.45 per ATX 2.2 (10.4…169.15 along the post, up to 45.75 from the rear face, R1), also open at the rear. A 6×8 rib runs along the front, a solid 7.8 mm block at the bottom takes the floor screws (4.8 above the bottom). **Next to the ports only the 14 × 8 mm front section carries the post: mill the opening last, and do not handle the post by its lower end until the floor is on.** At the top a 1.2 mm wall for the GPU end: 4 holes Ø2.9, countersunk Ø4.9, for the card's original PCI bracket screws, 4 port windows and 4 air windows. Above it a 2.2 mm bridge, a 24×40 cavity for GPU air, 5 slots 5×11 at 8 pitch and 2 holes Ø3.4 with Ø6 counterbore for the top screws. Groove 46 +0.05, 3.2 deep, at the shelf joint. Port heights and card screws follow measurements taken on 2026-12-29; the position of the ports across the card thickness, the air windows and the screw thread still come from photos: **do not make it before they are measured** | drawing, STEP 013 |
| 2 | Frame top | 1 | 288×27×57 | Sits between the posts, 287.9 long in a 288 gap: fit it so that it goes in by hand. Outer faces and R2 edges are made to size; after assembly remove only the steps at the joints. No screws from above, 4 M3 threads in the ends. A channel inside, open to the right post, with a 3 mm wall above it; 21 slots 5×34.7 at 9 pitch for warm GPU air; 2 grooves 2.2×3 at the lower left for the side plate tenons | drawing, STEP 002 |
| 3 | Floor with rim | 1 | 312×13×73 | Same outline as the covers, flush joint. Plan corners R6, inside R4.2; rim 1.6, on the sides 2, none at the posts. PSU recess 1 deep with a through cutout 103×54 (exhaust, socket, switch) and 4 countersunk holes for the PSU screws; 15 slots 5 wide, only under the motherboard; 2.1 mm walls at both posts with 2 side threads each; a 14.7×28 cutout on the right to release the 8-pin latch from below. **Make it only after measuring the motherboard and the PSU** | drawing, STEP 003 |
| 8 | GPU side plate | 2 | 49×85×5 with tenon | From 5 mm plate. Solid, mirrored pair, flush with the frame, 0.3 gap all round. The edge next to the GPU has the straight part of the 6×3.46 window bevel. **No screws:** a tenon 2 thick and 3 long on the left, bottom and top runs in the grooves of post, shelf and top. Mill from both sides, fit the tenon so that it slides in the grooves by hand. Make the bevel to size; after the frame is assembled, remove only the steps at the joints so that the lines meet | drawing 008, STEP 008 and 008-01 |

Assembled frame: drawing 010. Give frame, top and side plates to one shop: every part is made to the size on its own drawing, with no extra stock, and after assembly only the steps at the joints come off the faces, the R2 edges and the window bevel. The large faces have R2 edges, the outer post corners are R4. The window bevel is the same all round, 6 mm on the face and 3.46 deep: one pass with a standard 120° chamfer cutter. Do not order the right post before the graphics card has been measured, the left post before the GPU power plug and the USB cables have, the shelf before the riser has been test-fitted and the same plug measured, nor the floor before the motherboard and the PSU have been measured ([list](MEASUREMENTS.md)).

Quotes: the frame is the expensive part. It has thin walls, holes in the ends of long parts and needs several setups; one shop declined it for these reasons.

### Sheet parts

The steel on the drawings, 08ps, is plain cold-rolled mild steel: DC01, SPCC or AISI 1008 will do. The aluminium, AMg3, corresponds to EN AW-5754 (AlMg3).

| No. | Part | Qty | Size | Material | Work | Files |
|---|---|---|---|---|---|---|
| 9 | Motherboard tray | 1 | 170×186×21 | steel 1.5 | Laser, **one 90° bend** (lower flange), flat pattern 169.5×203.8. M3 threads straight in the sheet: 3 in the flange (cut Ø2.5, then tap); 2 holes Ø3.4 countersunk 90° Ø6 at the rear (before cutting, check them against the assembled frame with the floor screwed on, or drill them in place: countersunk screws have no play); 4 holes Ø4.22 for press-in M3 standoffs (SO-M3-8: 6.5 mm above the sheet, Mini-ITX asks for at least 6.35); a 2 mm relief slot at the end of the flange. **Cut after measuring the motherboard:** the cutout for the backside heatsink is an assumption | DXF, drawing, STEP 009 |
| 10 | GPU end bracket | 1 | 17×101×27 | steel 1.5 | Laser, **one 90° bend** (flange at the bottom), inside radius 1.5, flat pattern 115.3×26.8; no threads. **The holes are slotted** to absorb errors in the card dimensions: 2 slots 3.4×6 to the frame (±1.3 along the card), 2 slots 3.4×5 to the card (±0.8 in height), 27.4 apart, for M3. Screw position and thread were taken from a card on 2026-12-29; check against yours before cutting | DXF, drawing, STEP 014 |
| 7 | End panel | 1 | 43×312×1.5, R3 corners | steel 1.5, **not stainless**: magnets hold it | Laser, **no bends, no screws**. Keycap square 19×19 R1.5, USB-C slot 13.2×7.2, USB-A opening 14×6.6. Only a cover: the ports sit on plate 11. It also hides 2 of the top screws. Paint dark graphite. **Cut after measuring the USB cables and the keycap you bought** | DXF, drawing, STEP 007 |
| 11 | Port plate | 1 | 40×67×2, R3 corners | aluminium AMg3 (Al-Mg3), 2 mm | Laser, **no bends**, no threads. Behind the panel; carries the power key holder (18) and both USB ports. Keycap square 19.6×19.6 R1.5 with 2 × Ø3.4 for the holder; 4 × Ø3.4 to the post; USB-C slot 13.2×7.2 with 2 × Ø3.4 at 20 pitch; USB-A opening 14×8.5 with 2 × Ø2.9 at 20 pitch. Countersink all screw holes 90° from outside. **Cut after measuring the USB cables and the keycap you bought** | DXF, drawing, STEP 016 |

**Colour.** End panel, face of the port plate and feet: matt dark graphite, to match the RTX 5070 FE. Covers: light, to match the aluminium frame. Frame, top, floor and side plates: no paint and no anodising, the case is earthed through them. As a starting point hold RAL 9006 against the frame and RAL 7024 against the card (suggestion; NVIDIA publishes no code). Paint the face and the edges of the panel, 0.1 mm at most, and only prime the back, or it will stand proud of its recess. Port plate: paint the face only, 0.08 mm at most, the gap to the panel is 0.1.

Flat patterns use K = 0.4, an assumption: whoever bends the part should recalculate for their tooling. The DXF files contain the cutting contour only, 1:1, mm; the bend line is on the drawing. Powder coat the steel parts after bending, the tray after its standoffs are pressed in. Leave bare the places that earth the case: threads, standoff ends, countersinks and the underside of the flange on the tray, the underside of the flange on the GPU end bracket, the back of the port plate; the drawings show them.

### Printed

| No. | Part | Qty | Size | Material | How to print | Files |
|---|---|---|---|---|---|---|
| 5 | Slotted cover | 1 | 312×189×8 | ASA, PETG for a trial | Vertical slots 6.3 mm in two rows, 28 × 2, pitch 9.93, webs 3.63. Face 2.4, top wall 2.2; R6 on the top and side edges and the two top corners, 1.5 wall there. **No screws:** 2 pockets for Ø6×3 magnets at the top, a 20×1.5 fingernail slot in the middle of the top edge. ≈2.6 mm from the fans to the cover. Print face down, the tongue at the bottom needs supports; the first ≈0.8 mm of the R6 edge will come out rough, sand it | drawing, STEP 005 |
| 6 | Solid cover | 1 | 312×189×8 | ASA, PETG for a trial | Same shape without slots, hides the cables and the back of the PSU. The tray edge is ≈0.6 mm behind the rounded edge: neither the radius nor the wall can grow. **No screws:** one Ø6×3 magnet on the left, Ø10×2 in the middle and on the right. Print face down, the tongue at the bottom needs supports; sand the rounded edge as on No. 5 | drawing, STEP 006 |
| 4 | Foot | 2 | 14×28×125 | ASA, PETG for a trial, or milled aluminium | Print on its side so that the layers run along the foot, infill 60 % or more; 2 rubber pads 10×24×2 under each. Left and right are identical, the right one is turned 180°. **Print after measuring the C13 plug:** a plug taller than 27 mm needs taller feet | drawing, STEP 004 |
| 18 | Power key holder | 1 | 33×19×11 | ASA, PETG for a trial | Two posts to the port plate with a 1.5 mm plate between them, 14×14 cutout for an MX switch (spec: 14 ±0.05, plate 1.5 ±0.1). Print plate down, no supports, 100 % infill; 2 M3 threads in the plastic. The 9.3 mm post height sets how far the keycap stands out: ≈2…3 mm with a normal MX switch and an XDA cap, 1–2 mm inside when pressed (calculated). Print a trial one and adjust | drawing, STEP 017 |

Do not use PLA: it is warm next to the cooler and PSU, and the slotted cover sits in the cooler exhaust, ≈45 °C by calculation. The covers need a 320 mm bed or have to be split (not done in the model). The tongue of the slotted cover is only 1 mm thick, which is fragile in plastic. Plastic does not shield against interference.

### Cut by hand

| No. | Part | Qty | Size | Material |
|---|---|---|---|---|
| 12 | Pad under the GPU | 2 | 22×2×28 | rubber 2 |
| — | Pad under a foot | 4 | 10×24×2 | rubber 2 |

**Files.** `cad/make.py` creates everything, sorted by who gets it: `drawings/cnc/` for milling (STEP, PDF), `drawings/laser/` for sheet (DXF for cutting, PDF and STEP for bending), `drawings/print/` for printing (STEP, PDF; current slicers open STEP directly). Every drawing exists in English (`SLAB…`) and Russian (`СЛАБ…`). Drawing numbers 010–013 belong to the frame, so the GPU end bracket (10) is 014, the port plate (11) is 016 and the key holder (18) is 017; 015 is not used.

**Printing a mock-up.** Longer than 256 mm: posts (322), shelf (293 with tenons), top (288), floor, both covers and the end panel (312). On a 256×256 bed the top, the shelf, the end panel and the posts fit only diagonally and only just, the posts standing on edge. The floor fits diagonally on a bed of 270 mm or more, the covers need 320 mm; on a smaller bed split them. The tenon clearance is too tight for printing: take 0.2–0.3 mm off the width of the shelf tenons.

## To buy

| No. | What | Qty | What to check |
|---|---|---|---|
| 13 | MSI MPG B850I Edge Ti WiFi, CPU, RAM up to 40 mm tall, M.2 SSD | 1 | **Measure the board before ordering metal** ([list](MEASUREMENTS.md), [sheet 3](measure-3-board.en.png)): height of the low heatsink step next to the socket (the cooler heatpipes pass over it, ≈2 mm spare), backside heatsink, 8-pin latch |
| 14 | Thermalright AXP90-X47, 47 mm with fan | 1 | AM5 version, 47 mm height. **It should fit this board with ≈2 mm to spare:** the heatpipe bends hang over the low heatsink step, ≈9 ±1.5 mm from photos, with ≈11 mm below the pipes. On this board the fins can only stand vertically. The fan is flipped during assembly so that it blows outwards |
| 15 | Thermaltake Toughpower SFX 750W | 1 | The floor uses 4 corner holes, which this unit has (photo). The SFX standard has three, one of them not in a corner: check any other PSU first |
| 16 | RTX 5070 Founders Edition | 1 | The port end with the bracket off, to 0.1 mm, before ordering the right post |
| 17 | ADT-Link **K33UF-BK** riser, PCIe 5.0 x16, 5 cm cable. Not UL, UR, UH, UP (socket across) and not FG (latch out of reach) | 1 | **Buy it before milling the shelf.** From the manufacturer's STEP: slot board 116 mm, 2 holes Ø3.5 at 108 pitch, socket 7.5 deep, 41.6 mm of free cable. The slots of board and card are offset by ≈6 mm, the cable takes that up. The loop shape is calculated, radius ≈4.2 mm. **Check** that the plug clears the M.2 heatsink (≈2 mm in the model) |
| — | 12V-2x6 (12VHPWR) cable, 16 pin on both ends, flat | 1 | **Only one made for this PSU:** modular pinouts differ. ≈310 mm needed, the stock cable is 400 (HWBusters review). Plug with latch no larger than 27×19, ribbon up to ≈24 wide: 20×5 in the model, width from a photo, thickness assumed. Check a third-party cable with a multimeter before first use |
| — | Mains cord with an angled C13 plug, 3×0.75 mm² or more | 1 | **The cable must leave to the right, along the case; plug height from the socket frame ≤27 mm**, the table is ≈28 away (18 in the model is an assumption); width up to 27 mm |
| — | **MX-type** keyboard switch (Cherry MX, Gateron, Kailh), 2 pins | 1 | **Normal height**, low profile will not do. A stiff one is better against accidental presses. Momentary. Plus a 40 cm wire with a 2-pin socket |
| — | **1u keycap** with MX cross | 1 | White XDA without legend in the render. **Measure** it on the switch (15a on [sheet 2](measure-2-cables.en.png)): 16 mm from the switch flange to the top of the cap in the model, 14.7…16.3 expected |
| — | Panel USB-C: Type-E to Type-C cable, 50 cm, **without PCI bracket** (JEYI or RAGEER) | 1 | Flange 28×9, body 14×6.7 (seller's drawing). Measure the hole pitch (20 in the plate) and whether it has M3 threads, otherwise 2 nuts. Plug overmould up to 12.35×6.5 fits |
| — | Panel USB-A: flat 19-pin cable to one USB 3.0 socket with ears, **20 mm pitch, 30 cm** | 1 | **Measure:** how far the metal stands out of the flange (9.5 in the model), the flange (27×12×4 assumed), the holes. Cables with 28–30 mm pitch do not fit the window |
| — | Press-in M3 standoff, 8 mm: PEM SO-M3-8 or equal | 4 | For the tray. Hole 4.22 (+0.08), at least 6 mm to the sheet edge, sheet from 1 mm (PEM catalogue). Needs a press |
| — | Spacers for the USB-A flange, 6 mm, bore Ø2.7–3 | 2 | Length = metal overhang − 3.5 |
| — | Neodymium magnet Ø6×3 | 3 | Glued to the bottom of the cover pockets, they land on M3×6 screw heads. The covers weigh 82 and 151 g (model): check the force on a trial print |
| — | Neodymium magnet Ø10×2 | 6 | 4 in the left post for the end panel (152 g), not above the recess floor; 2 in the solid cover, straight onto the steel tray. Check the force on a piece of 1.5 mm steel |
| — | Self-adhesive foam, 0.5–1 mm | strip | On the upper tenon of the side plates, against rattling |
| — | Thin adhesive tape, 0.1–0.15 mm | strip | On the inner side of the side plate tenons, 1–2 layers: the tenon has 0.2–0.4 mm of play in the grooves (assembly, step 12). Thickness calculated from the tolerances, adjust on assembly |

## Fasteners

All screws are standard, nothing has to be filed down. Outside: black Torx.

| Head | Outside, Torx | Inside, cross | Bit |
|---|---|---|---|
| pan | ISO 14583 | ISO 7045 | M2.5 T8, M3 T10, M4 T20 |
| countersunk 90° | ISO 14581 | ISO 7046 | M2.5 T8, M3 T10 |
| cylinder, counterbored | ISO 14579 | — | M3 T10, M4 T20 |

Torx and cross heads have the same size, so Torx can be used inside as well. The card's own screws need their own bits, T4 at the far end. Cylinder head screws: class 8.8; for the rest 4.8 or stainless A2-70 is enough (estimate).

| Screw | Total | Where |
|---|---|---|
| **Outside, Torx** | | |
| M3×6 pan | 3 | tray, from below |
| M3×10 countersunk | 2 | floor to right post, from the side |
| M3×20 cylinder or pan | 4 | frame top, from the ends: 2 visible on the port side, 2 under the panel |
| M4×20 cylinder | 4 | posts to shelf (Ø7 head), 2 per side |
| the card's original PCI bracket screws | 4 | card to right post; do not buy, they come off with the bracket. Look like M2.5 countersunk, length assumed |
| M4×10 pan | 4 | feet, 2 each; do not use longer ones: on the left the PSU sits right behind the floor |
| 6-32×1/4″ countersunk (≈6 mm), cross or hex drive | 4 | PSU from below through the floor. Imperial thread of the PSU itself |
| **Under the end panel** | | |
| M3×8 countersunk | 10 | 4 for port plate to post, 2 for the key holder, 2 for USB-C, 2 for floor to left post |
| M2.5×16 countersunk | 2 | USB-A through the 6 mm spacers; diameter assumed; 2 nuts if the flange has no threads |
| **Inside** | | |
| M3×6 pan, **plain steel** | 3 | for the cover magnets: 2 at the front, 1 at the rear left. Not stainless |
| M3×6 pan | 4 | motherboard |
| M3×8 pan | 4 | 2 for the GPU end bracket, 2 for the riser slot |
| M3×8 countersunk | 2 | top of the tray |
| M3×5 pan | 2 | far end of the card: the original screw is M3 with a Torx T4 socket, ≈3.5 mm under the head (photo with a ruler, 2026-12-29), plus 1.5 mm for the bracket. Drive it in by hand the first time |

Do not buy the M2.5 screws for USB-A before measuring. Pan head M4×20 will not do: the head is wider than the Ø7.5 counterbore.

## Holes

Every screw in the model has a real hole. `checks/holes.sh` verifies them.

| Screw | Clearance | Tapping drill, metal | Head |
|---|---|---|---|
| M2.5 | 2.9 | — (thread in the card, nuts at USB-A) | 90° countersink: Ø4.9 in the right post (GPU screws), Ø5.6 in the port plate (USB-A) |
| M3 | 3.4 | 2.5 | on the surface. Top screws: Ø6 counterbore in both posts, 3 deep on the right, 3.1 below the panel recess on the left. Top of the tray: 90° countersink to Ø6. Lower end of the posts: 90° to Ø6.4, on the left from the floor of the panel recess, on the right sunk another 0.9 so that the head stays below the R4 corner. Port plate: 90° to Ø6.4 |
| M4 | 4.4 | 3.3 | in the foot from below; frame posts: Ø7.5 counterbore, 4.5 deep on the right, 4.9 below the panel recess on the left |
| 6-32 | 3.9 | — (thread in the PSU) | 90° countersink Ø7.4 in the floor |

Frame joints are tenon and groove: tenons 45.94 −0.04 wide and 3 long on the shelf ends, grooves 46 +0.05 wide and 3.2 deep in the posts. The clearance across the thickness of the case is 0.06…0.15 mm: the tenon lines up the posts, a step of up to ≈0.1 mm (estimate) can remain and is sanded away. In height the shelf rests on the post ledges; lengthwise its end faces butt against the posts around the tenons. The M4 screws pass through the tenons and only clamp.

### Which thread goes where

In the STEP files and on the 3D page the threaded holes have the tapping drill size, 2.5 mm for M3 and 3.3 mm for M4; the thread itself is not modelled.

Same as the "Threads" mode of the 3D page. The depths are suggestions: blind holes have 1–2.5 mm of thread beyond the screw end plus 1.5–3 mm of run-out.

| Part | Thread | Qty | Holds | Engaged, mm | Thread / drill depth |
|---|---|---|---|---|---|
| 1 Frame | M3×0.5 | 2 | tray, shelf lugs | 6.5 | 9 / 11 |
| 1 Frame | M3×0.5 | 2 | GPU end bracket | 6.5 | 9 / 11 |
| 1 Frame | M3×0.5 | 2 | riser slot, shelf bosses | 6.4 | through, 8.2 |
| 1 Frame | M3×0.5 | 2 | screws for the slotted cover magnets | 6 | 7 / 8.5 |
| 1 Frame | M3×0.5 | 4 | port plate | 4.3 below, 6 above | below through, 4.3; above 7 / 9 |
| 1 Frame | M3×0.5 | 1 | screw for the solid cover magnet, left | 6 | 7 / 8.5 |
| 1b Shelf | M4×0.7 | 4 | frame posts | left 12.5, right 13.8 | 14.5 / 17.5 and 16 / 19, from the tenon end |
| 2 Top | M3×0.5 | 2 | left post, M3×20 from the end | 7.7 | through into the channel, 9 |
| 2 Top | M3×0.5 | 2 | right post, M3×20 from the end | 9.9 | 11 / 13 |
| 3 Floor | M3×0.5 | 4 | both posts, side screws | left 1.5, right 2.1 | through, 2.1 walls: 0.4 N·m max |
| 3 Floor | M4×0.7 | 4 | feet | 1.8 | through, 2 left, 3 right: 0.6 N·m max |
| 9 Tray | M3×0.5 | 4 | motherboard, 6.5 mm standoffs | 4.4 | ready-made in the standoffs |
| 9 Tray | M3×0.5 | 3 | floor | 1.5 | through the 1.5 sheet: 3 turns, 0.4 N·m max |
| 18 Key holder | M3×0.5 | 2 | port plate | 6 | 7 / 9, in plastic: with a tap or the screw itself, gently |

To be tapped: 24 × M3, 8 × M4, plus 2 × M3 in the plastic key holder.

A printed mock-up needs brass inserts: 17 × M3 and 4 × M4. The floor (4 × M3, 4 × M4) and the tray flange (3 × M3) are too thin for inserts, press-in standoffs will not hold in plastic, and magnets will not stick to a printed panel or tray: a mock-up needs its own solution for all of these.
