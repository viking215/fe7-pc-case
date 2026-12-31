# What still has to be measured

[По-русски](MEASUREMENTS.ru.md) · [Parts](PARTS.md) · [Assembly](ASSEMBLY.md)

**Only the graphics card has been measured on real hardware, on 2026-12-29, and not completely: those items are ticked.** The other numbers in the model come from specifications, standards, review photos or plain assumptions. Until an item is ticked, treat the parts named after "Blocks" as preliminary and do not have them made.

If you own one of these components and a caliper, a number with the item ID and a photo in an issue would help. The sheets show where each ID is: [1, graphics card](measure-1-gpu.en.png), [2, cables and PSU](measure-2-cables.en.png), [3, motherboard](measure-3-board.en.png).

## 1. Graphics card, bracket removed: most important

Accuracy 0.1 mm for item 9, 0.5 mm for the rest. Blocks: right post 013. GPU end bracket 014 is ready, but check its drawing against your card before having it made.

- [ ] **9i. Middle of the ports from the fan side.** Measure first. Model 27.3 (photo), ≈23.7 in a hobbyist STEP
- [ ] **Bracket screws: thread, length, head diameter.** Model M2.5, 4 mm, Ø4.7: assumption
- [ ] **How far the ports stand out of the end.** Model 0.9 (STEP)
- [ ] **Does the bracket hold the PCB or the heatsink?** Should not. If it does, this mount will not work
- [ ] **Item 9 once more, to 0.1 mm.** The first measurement was not precise, and the port windows leave only ≈0.5–1 mm
- [ ] **Air windows between the bracket screws.** Model: 4 windows 16 × 15.5 at 19.2 pitch (photo)

Measured and entered into the model:

- [x] **9e. Middle of HDMI from the body bottom.** 12.5 (was 11.5), not precise
- [x] **9f, 9g, 9h. Port pitch.** 22 / 21.2 / 21.2 (was 22.4 / 21 / 21), not precise
- [x] **9a, 9b, 9c, 9d. Bracket screws.** 81 / 27.7 / 4.5 / 6.4, as in the model, not precise
- [x] **1. Body bottom to the end of the PCIe contacts.** 14.1 (was 13.8)
- [x] **2. Body height.** 97.8 (was 97); 111.9 with the contacts, specified 112
- [x] **3, 4a, 4b, 6b. PCB position, contacts, thickness.** 34.5 / 46 / 130 / 40, as in the model
- [x] **5a–5d. The two screws on the far end.** 29 / 27.4 / 29 (was 30 / 29 / 28). Thread M3 (was M2.5), T4 socket, ≈3.5 mm under the head; thread and length from a photo with a ruler
- [x] **6a. Body length without bracket.** 241.5 (was 242)
- [x] **7. Corner radius.** R15 ±1, traced on graph paper
- [x] **8a–8d. Niche of the power connector.** 141 / 161 / 9.9 / 31 (was 142 / 162.5 / 8.5 / 31)

## 2. Motherboard: MSI MPG B850I Edge Ti WiFi

Blocks: buying the cooler, tray 009, floor 003.

- [ ] **19a. Low heatsink step next to the socket.** Model 9 ±1.5 (from photos), limit ≈10: the cooler heatpipes pass above it. Measure before buying the cooler
- [ ] **19b. Strip behind that step.** Model 13 ±1.5
- [ ] **19f. Parts on the back of the board.** Model up to 5. Limit 9 over the tray cutout, 6.5 elsewhere. Decides the cutout in the tray
- [ ] **19d. M.2 heatsink to the middle of the PCIe slot.** Model 5.9, a photo suggests 4.6. Decides whether the riser plug clears it
- [ ] **19c. Height of the M.2 heatsink.** Model 22 ±3
- [ ] **19e. CPU lid above the board.** Model 7.6, WikiChip says 7.98 ±0.6. The difference comes off the 2.6 mm between fan and cover
- [ ] **Latch of the 8-pin CPU plug beyond the board edge.** Model 4.2, limit 10
- [ ] 18a–18f. I/O shield. Cross-check only: the opening follows ATX 2.2

## 3. Riser ADT-Link K33UF-BK

Blocks: shelf 012. Buy it before milling the shelf.

- [ ] **Slot board and holes** against the STEP: 116 mm, holes Ø3.5 at 108 pitch, socket 7.5 deep
- [ ] **Does the plug clear the M.2 heatsink?** ≈2 mm in the model
- [ ] **Does the 5 cm cable form the loop?** Calculated radius ≈4.2 mm, 4–11 mm to the motherboard fan

## 4. Cables and connectors

- [ ] **13a–13c. Panel USB-C: hole pitch, flange length and width.** Model 20 / 28 / 9. Also check whether the holes are threaded and how far the metal sticks out of the flange. Blocks end panel 007, port plate 016 and left post 011
- [ ] **14a–14c. Panel USB-A: hole pitch, flange length and width.** Model 20 / 27 / 12, the metal sticks out 9.5: mostly assumed. Also check whether the holes are threaded. Blocks 007, 016 and 011
- [ ] **12a, 12b. Angled C13 plug: height from the socket frame, width, cable direction.** Model 18, limit 27 for both; the cable must leave to the right. A taller plug needs taller feet 004
- [ ] **10a–10c. GPU power plug with latch.** Limit 27 × 19 (the shelf window is 28 × 20), 15 standing out of the card. Blocks shelf 012 and left post 011
- [ ] **11a, 11b. Body of your monitor plug.** Limit 22 × 13.4

## 5. Power key, RAM, power supply

- [ ] **15a. MX switch flange to the top of the keycap.** Model 16. Holder 017 follows from it: dimension A on its drawing = 15a − 6.7
- [ ] **15b. Keycap width.** Model 18.2, the opening in the panel is 19. Blocks 007 and 016
- [ ] **16. Height of the RAM module.** Model 34, limit 40
- [ ] **17a–17c. Position of the mains socket on the PSU.** Model 10.7 / 18.5 / 3.8 (from photos). The cutout in floor 003 follows from it
- [ ] **PSU housing at the floor: width and thickness.** SFX standard 125 × 63.5, the recess in floor 003 is 125.6 × 64.2

## 6. After the first trial assembly

- [ ] Fit of the tenons and of the frame top; steps at the joints
- [ ] Holding force of the magnets
- [ ] Warp of the printed covers: only ≈2.6 mm to the fans
- [ ] Earth continuity of every metal part except the painted end panel
- [ ] CPU, RAM, SSD and GPU temperatures with the cooler fan both ways round. All numbers in this project are calculated
- [ ] Noise

## Checked against documents, not hardware

GPU outer size, PSU, cooler, motherboard hole pattern, ATX I/O opening, PCIe contacts, MX switch and riser agree with their specifications or manufacturer files.
