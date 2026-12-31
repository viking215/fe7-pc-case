# Slab ITX: a 6.7-litre case for the RTX 5070 FE

**English** · [По-русски](README.ru.md)

![Slab ITX, render](images/hero.jpg)

**[Open the 3D model in your browser](https://viking215.github.io/fe7-pc-case/)**: rotate it, take the covers off, step through the assembly.

A flat Mini-ITX case, 318 × 322 × 73 mm without feet. The graphics card shows through a window in the upper half; the motherboard, cooler and power supply sit below it.

> [!IMPORTANT]
> **This is a design, not a finished product. Nothing has been made or assembled.** I don't have the money to have the parts made, so I'm putting the project on hold and publishing everything I have. Maybe it will be useful to someone.
>
> Some dimensions come from photos, not from real hardware. Before ordering any part, go through [what still has to be measured](docs/MEASUREMENTS.md).

## Specifications

| | |
|---|---|
| Size | 318 × 322 × 73 mm, 352 mm tall with feet |
| Volume | ≈6.7 L (7.4 L as a plain box) |
| Graphics card | RTX 5070 Founders Edition, PCI bracket removed |
| Motherboard | MSI MPG B850I Edge Ti WiFi (Mini-ITX, AM5) |
| CPU cooler | Thermalright AXP90-X47, 47 mm |
| Power supply | Thermaltake Toughpower SFX 750W |
| Riser | ADT-Link K33UF-BK, PCIe 5.0 x16, 5 cm |
| Front I/O | 1 × USB-C, 1 × USB-A, power button: an MX switch with a normal keycap |

<img src="images/size.en.jpg" width="640" alt="Dimensions">

The case is designed around exactly these parts. Another board, card or cooler means changing the model.

| ![Slotted side](images/front.jpg) | ![Solid side](images/back.jpg) |
|---|---|
| Cooler and PSU side: slotted cover | Motherboard side: solid cover |

![Inside](images/inside.en.jpg)

## How it works

- **Frame:** two milled posts and a shelf, tenon and groove joints, 4 × M4. The top is a separate part, and the graphics card goes in from above.
- **Covers and end panel** are held by magnets. There are no screws on the large sides.
- **Graphics card** is held by its own 4 bracket screws through the wall of the right post and by a small bracket on the other end.
- **Power supply** stands on the floor. The mains cord plugs straight into it from below, so there is no mains wiring inside the case.
- **Airflow:** no case fans. The cooler fan is turned round and blows out through the slotted cover. Calculated CPU temperature is ≈82–85 °C at 88 W and 24 °C in the room. This is a calculation, not a test.

![Airflow](images/air.en.jpg)

![Simulated airflow and temperatures](images/heat.en.png)

Why the cooler fan is reversed: the CPU barely changes, but in the simulation the RAM runs about 12 °C cooler and the air at the M.2 slot about 30 °C cooler. The simulation solves flow and heat together on a 1.65 mm grid. It does not include the graphics card or the small fan on the motherboard, and the 2.6 mm gap between fan and cover is only about two grid cells wide. Trust the differences more than the absolute numbers.

## What is in the repository

**[Download everything as one ZIP](https://github.com/viking215/fe7-pc-case/archive/refs/heads/main.zip)** (about 12 MB). This is the easiest way to get the STEP and DXF files: "Save link as" on a file in the list saves a web page, and a partly downloaded STEP will not open.

| Path | Contents |
|---|---|
| [`index.html`](https://viking215.github.io/fe7-pc-case/) | 3D model. Also works offline, just open the file |
| [`drawings/`](drawings/README.md) | 15 drawings (PDF, English and Russian; Russian GOST format, first-angle projection), STEP and DXF files, sorted by process: milling, laser, printing |
| [`docs/PARTS.md`](docs/PARTS.md) | Parts to make and buy, screws, threads, materials |
| [`docs/ASSEMBLY.md`](docs/ASSEMBLY.md) | Fasteners, cables, assembly in 14 steps |
| [`docs/MEASUREMENTS.md`](docs/MEASUREMENTS.md) | What has not been measured yet, and which parts depend on it |
| `src/`, `cad/` | Sources of the 3D page (three.js) and of the solid models and drawings (CadQuery) |
| `checks/`, `tools/` | Model checks and build scripts |

![Parts](images/parts.en.jpg)

## If you want to build it

1. **Measure first.** The most important item is the port end of the RTX 5070 FE with its bracket removed. [The list](docs/MEASUREMENTS.md) shows which parts wait for which measurement.
2. **Print a mock-up** before paying for metal. There are no STL files, but common slicers open STEP directly. The longest part is 322 mm. The fits on the drawings are meant for metal: for a printed copy, take 0.2–0.3 mm off the shelf tenons.
3. **Then the metal.** Seven parts are milled from aluminium, four are laser-cut from sheet, and the covers, feet and power key holder are printed.

The milled frame is the expensive part: thin walls, holes in the ends of long parts, several setups. My own estimate for all seven milled parts is 27–40 machine hours. One machinist turned the job down.

![Assembly](images/steps.en.jpg)

> [!WARNING]
> **Mains voltage.** The power supply works from 110–240 V. Never open it. Unplug the cord before any work. The case is metal: check that every metal part except the magnetic end panel has a reliable connection to protective earth before you switch it on. You build and use this at your own risk.

## How you can help

- **Have an RTX 5070 FE, this MSI board or the riser?** Send measurements in an [issue](https://github.com/viking215/fe7-pc-case/issues), with the item number from the list.
- **Found a mistake** in the model or a drawing? Open an issue.
- **Built it, or a part of it?** I would love to see photos.

I may answer slowly while the project is on hold.

## Changing the model

```bash
python3 tools/build.py      # src/ → index.html and index.ru.html
python cad/make.py          # cad/ → drawings/: PDF, STEP, DXF
python cad/web.py           # cad/ → meshes for the 3D page, then run tools/build.py
```

The CAD scripts need Python with `cadquery` (tested with 2.8.0 on Python 3.13) and `ezdxf`. Drawings and screenshots need Google Chrome. The scripts were only run on macOS. Dimensions live in both `src/app.js` and `cad/parts_cad.py`: change them together. Code comments are in Russian.

| Check | What it does |
|---|---|
| `checks/holes.sh` | Follows each of the 52 screws: what it passes through and how much thread it gets |
| `checks/clash.sh` | Looks for parts that run into each other |
| `checks/path.sh` | Moves the parts through the assembly steps and looks for collisions |

The expected output of the checks is in [docs/ASSEMBLY.md](docs/ASSEMBLY.md#model-checks).

## Sources and credits

- The idea of a slab with a window for the card, the rounded look and the bracket-free card mount come from the **Mugitya FE9**. All geometry here is my own; no FE9 files were used. This project is not affiliated with Mugitya, NVIDIA, MSI, Thermalright, Thermaltake or ADT-Link.
- Dimensions: ATX 2.2, PCIe CEM 2.0, manufacturer specifications, and photos from the iXBT, TechPowerUp and LanOC reviews.
- [three.js](https://threejs.org) r128 (MIT) and the [osifont](https://github.com/hikikomori82/osifont) typeface (LGPL-3.0 with font exception).
- The model, drawings and texts were made with the help of Claude, an AI assistant. Check everything before you spend money.

## Licence

© 2026 viking215.

- **3D model, drawings, STEP and DXF files, images and documents:** [CC BY-SA 4.0](LICENSE-DESIGN). You may build it, change it and sell what you make. Name the author, link to this repository, and if you share modified files, keep the same licence.
- **Code** (`src/app.js`, `src/page.html`, and the scripts in `cad/`, `checks/` and `tools/`): [MIT](LICENSE).
- **Third-party parts** keep their own licences: three.js ([MIT](src/vendor/LICENSE)) and osifont ([LGPL-3.0](cad/osifont-license/LGPL-3.0.txt) with font exception).
