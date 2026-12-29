# What still has to be measured

[По-русски](MEASUREMENTS.ru.md) · [Parts](PARTS.md) · [Assembly](ASSEMBLY.md)

**None of the items below has been measured on real hardware.** The numbers in the model come from specifications, standards, review photos or plain assumptions. Until an item is ticked, treat the parts in the "Blocks" column as preliminary and do not have them made.

If you own one of these components and a caliper, a number with the item ID and a photo in an issue would help. The sheets show where each ID is: [1, graphics card](measure-1-gpu.en.png), [2, cables and PSU](measure-2-cables.en.png), [3, motherboard](measure-3-board.en.png).

## 1. Graphics card, bracket removed: most important

Accuracy 0.1 mm for item 9, 0.5 mm for the rest. Blocks: right post 013, shelf 012, end bracket 014.

- [ ] **9e. Middle of HDMI from the body bottom.** Model 11.5, a review photo suggests 12.4. Measure first: the window in the post has almost no margin
- [ ] **9f, 9g, 9h. Port pitch.** Model 22.4 / 21 / 21
- [ ] **9i. Middle of the ports from the fan side.** Model 27.3 (photo), ≈23.7 in a hobbyist STEP
- [ ] **9a, 9b. Pitch of the 4 bracket screws.** Model 81 × 27.7 (photo), 80 × 26 in the STEP
- [ ] **9c, 9d. Lower screws from the body bottom; nearer screws from the fan side.** Model 4.5 and 6.4
- [ ] **Bracket screws: thread, length, head diameter.** Model M2.5, 4 mm, Ø4.7: assumption
- [ ] **How far the ports stand out of the end.** Model 0.9 (STEP)
- [ ] **Does the bracket hold the PCB or the heatsink?** Should not. If it does, this mount will not work
- [ ] **1. Body bottom to the end of the PCIe contacts.** Model 13.8 (standard), 13.2 ±0.6 from photos. Sets the height of the riser slot
- [ ] **5a–5d. The two screws on the far end: position, thread, depth.** Model 30 / 29 / 28, M2.5. A Printables model for the 5080/5090 FE lists M3
- [ ] **8a–8d. Niche of the power connector.** Model 142 / 162.5 / 8.5 / 31 (photo with a ruler, ±1)
- [ ] **2, 3, 4a, 4b, 6a, 6b, 7. Body height, PCB position, contacts, length, thickness, corner radius.** Model 97 / 34.5 / 46 / 130 / 242 / 40 / R15

## 2. Motherboard: MSI MPG B850I Edge Ti WiFi

Blocks: buying the cooler, tray 009, floor 003, right post 013.

- [ ] **19a. Low heatsink step next to the socket.** Model 9 ±1.5 (from photos), limit ≈10: the cooler heatpipes pass above it. Measure before buying the cooler
- [ ] **19b. Strip behind that step.** Model 13 ±1.5
- [ ] **19f. Parts on the back of the board.** Model up to 5, limit 9. Decides the cutout in the tray
- [ ] **19d. M.2 heatsink to the middle of the PCIe slot.** Model 5.9, a photo suggests 4.6. Decides whether the riser plug clears it
- [ ] **19c. Height of the M.2 heatsink.** Model 22 ±3
- [ ] **19e. CPU lid above the board.** Model 7.6, WikiChip says 7.98 ±0.6. The difference comes off the 2.6 mm between fan and cover
- [ ] **Latch of the 8-pin CPU plug beyond the board edge.** Model 4.2, limit 10
- [ ] 18a–18f. I/O shield. Cross-check only: the opening follows ATX 2.2

## 3. Riser ADT-Link K33UF-BK

Blocks: shelf 012. Buy it before milling the shelf.

- [ ] **Slot board and holes** against the STEP: 116 mm, holes Ø3.5 at 108 pitch, socket 7.5 deep
- [ ] **Does the plug clear the M.2 heatsink?** ≈2 mm in the model
- [ ] **Does the 5 cm cable form the loop?** Calculated radius ≈4.2 mm, 6–13 mm to the motherboard fan

## 4. Cables and connectors

- [ ] **13a–13c. Panel USB-C: pitch, flange, threads.** Model 20 / 28 / 9. Blocks end panel 007 and port plate 016
- [ ] **14a–14c. Panel USB-A: pitch, flange, metal overhang.** Model 20 / 27 / 12 and 9.5, mostly assumed. Blocks 007 and 016
- [ ] **12a, 12b. Angled C13 plug: height from the socket frame, width, cable direction.** Model 18, limit 27 for both; the cable must leave to the right
- [ ] **10a–10c. GPU power plug with latch.** Limit 27 × 19 (the shelf window is 28 × 20), 15 standing out of the card
- [ ] **11a, 11b. Body of your monitor plug.** Limit 22 × 13.4

## 5. Power key, RAM, power supply

- [ ] **15a. MX switch flange to the top of the keycap.** Model 16. Holder 017 follows from it: its plate sits at X = 15a − 3
- [ ] **15b. Keycap width.** Model 18.2, the opening in the panel is 19
- [ ] **16. Height of the RAM module.** Model 34, limit 40
- [ ] **17a–17c. Position of the mains socket on the PSU.** Model 10.7 / 18.5 / 3.8 (from photos)

## 6. After the first trial assembly

- [ ] Fit of the tenons and of the frame top; steps at the joints
- [ ] Holding force of the magnets
- [ ] Warp of the printed covers: only ≈2.6 mm to the fans
- [ ] Earth continuity of every metal part
- [ ] CPU, RAM, SSD and GPU temperatures with the cooler fan both ways round. All numbers in this project are calculated
- [ ] Noise

## Checked against documents, not hardware

GPU outer size, PSU, cooler, motherboard hole pattern, ATX I/O opening, PCIe contacts, MX switch and riser agree with their specifications or manufacturer files.
