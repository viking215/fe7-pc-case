# Drawings · Чертежи

**The drawings are in the Russian GOST format, first-angle projection.** If you're used to US drawings, the side views will look swapped: the view from the left is on the right, the view from above is below.

Dimensions are in millimetres; scales and fits are given on the sheets. STEP is the body at nominal size, DXF is the 1:1 cutting outline (bend lines are only in the PDF). Take tolerances, max radii and edge breaks from the PDF: if the files differ, the PDF governs. "Part" is the number in [PARTS](../docs/PARTS.md), where you will find quantities, materials and screws.

To download a file, open it and press the download button, or take [everything as one ZIP](https://github.com/viking215/fe7-pc-case/archive/refs/heads/main.zip). "Save link as" saves a web page, not the file.

**Чертежи оформлены по ГОСТ (ЕСКД), проекции — по методу первого угла:** вид слева стоит справа от главного, вид сверху — под ним.

Размеры в миллиметрах, масштабы и посадки указаны на листах. STEP — тело в номинальных размерах, DXF — контур реза 1:1 (линии гиба только в PDF). Допуски, радиусы max и притупление кромок брать из PDF: при расхождении верен PDF. Part — номер детали в [PARTS](../docs/PARTS.ru.md): там количество, материал и винты.

Чтобы скачать файл, откройте его и нажмите кнопку загрузки или возьмите [всё одним ZIP](https://github.com/viking215/fe7-pc-case/archive/refs/heads/main.zip). «Сохранить ссылку как» сохранит веб-страницу, а не сам файл.

**Do not have a part made until everything in its "Measure first" cell has been measured:** see [MEASUREMENTS](../docs/MEASUREMENTS.md).

**Не отдавать деталь в работу, пока не измерено то, что указано в последнем столбце:** см. [список замеров](../docs/MEASUREMENTS.ru.md).

## CNC milling · Фрезеровка

| Drawing | Part | Name | PDF | Model | Measure first · Сначала измерить |
|---|---|---|---|---|---|
| 002 | 2 | Frame top · Верх рамы | [EN](cnc/SLAB.000000.002%20Frame%20top.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.002%20%D0%92%D0%B5%D1%80%D1%85%20%D1%80%D0%B0%D0%BC%D1%8B.pdf) | [STEP](cnc/SLAB.000000.002.step) |  |
| 003 | 3 | Floor · Дно | [EN](cnc/SLAB.000000.003%20Floor.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.003%20%D0%94%D0%BD%D0%BE.pdf) | [STEP](cnc/SLAB.000000.003.step) | motherboard, PSU · плата, БП |
| 008 | 8 | GPU side plate, 2 versions · Вставка у карты, 2 исполнения | [EN](cnc/SLAB.000000.008%20GPU%20side%20plate.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.008%20%D0%92%D1%81%D1%82%D0%B0%D0%B2%D0%BA%D0%B0%20%D1%83%20%D0%BA%D0%B0%D1%80%D1%82%D1%8B.pdf) | [STEP -01](cnc/SLAB.000000.008-01.step) · [STEP](cnc/SLAB.000000.008.step) |  |
| 010 | 1 | Frame, assembly · Рама, сборочный | [EN](cnc/SLAB.000000.010%20Frame.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.010%20%D0%A0%D0%B0%D0%BC%D0%B0.pdf) |  |  |
| 011 | 1a | Left post · Стойка левая | [EN](cnc/SLAB.000000.011%20Left%20post.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.011%20%D0%A1%D1%82%D0%BE%D0%B9%D0%BA%D0%B0%20%D0%BB%D0%B5%D0%B2%D0%B0%D1%8F.pdf) | [STEP](cnc/SLAB.000000.011.step) | GPU power plug, USB cables · штекер питания карты, кабели USB |
| 012 | 1b | Shelf · Полка | [EN](cnc/SLAB.000000.012%20Shelf.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.012%20%D0%9F%D0%BE%D0%BB%D0%BA%D0%B0.pdf) | [STEP](cnc/SLAB.000000.012.step) | riser, GPU power plug · райзер, штекер питания карты |
| 013 | 1c | Right post · Стойка правая | [EN](cnc/SLAB.000000.013%20Right%20post.pdf) · [RU](cnc/%D0%A1%D0%9B%D0%90%D0%91.000000.013%20%D0%A1%D1%82%D0%BE%D0%B9%D0%BA%D0%B0%20%D0%BF%D1%80%D0%B0%D0%B2%D0%B0%D1%8F.pdf) | [STEP](cnc/SLAB.000000.013.step) | GPU · карта |

## Laser cutting · Лазерная резка

| Drawing | Part | Name | PDF | Model | Measure first · Сначала измерить |
|---|---|---|---|---|---|
| 007 | 7 | End panel, steel 1.5 · Панель на торце, сталь 1,5 | [EN](laser/SLAB.000000.007%20End%20panel.pdf) · [RU](laser/%D0%A1%D0%9B%D0%90%D0%91.000000.007%20%D0%9F%D0%B0%D0%BD%D0%B5%D0%BB%D1%8C%20%D0%BD%D0%B0%20%D1%82%D0%BE%D1%80%D1%86%D0%B5.pdf) | [STEP](laser/SLAB.000000.007.step) · [DXF](laser/007-panel-st1.5.dxf) | USB cables, keycap width · кабели USB, ширина кейкапа |
| 009 | 9 | Motherboard tray, steel 1.5 · Поддон платы, сталь 1,5 | [EN](laser/SLAB.000000.009%20Motherboard%20tray.pdf) · [RU](laser/%D0%A1%D0%9B%D0%90%D0%91.000000.009%20%D0%9F%D0%BE%D0%B4%D0%B4%D0%BE%D0%BD%20%D0%BF%D0%BB%D0%B0%D1%82%D1%8B.pdf) | [STEP](laser/SLAB.000000.009.step) · [DXF](laser/009-tray-st1.5.dxf) | motherboard, assembled frame with the floor (holes 2) · плата, собранная рама с дном (отв. 2) |
| 014 | 10 | GPU end bracket, steel 1.5 · Рейка карты, сталь 1,5 | [EN](laser/SLAB.000000.014%20GPU%20end%20bracket.pdf) · [RU](laser/%D0%A1%D0%9B%D0%90%D0%91.000000.014%20%D0%A0%D0%B5%D0%B9%D0%BA%D0%B0%20%D0%BA%D0%B0%D1%80%D1%82%D1%8B.pdf) | [STEP](laser/SLAB.000000.014.step) · [DXF](laser/014-bracket-st1.5.dxf) | screw positions on your GPU · места винтов на вашей карте |
| 016 | 11 | Port plate, aluminium 2 · Пластина портов, алюминий 2 | [EN](laser/SLAB.000000.016%20Port%20plate.pdf) · [RU](laser/%D0%A1%D0%9B%D0%90%D0%91.000000.016%20%D0%9F%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D0%BD%D0%B0%20%D0%BF%D0%BE%D1%80%D1%82%D0%BE%D0%B2.pdf) | [STEP](laser/SLAB.000000.016.step) · [DXF](laser/016-plate-al2.dxf) | USB cables, keycap width · кабели USB, ширина кейкапа |

## 3D printing · Печать

| Drawing | Part | Name | PDF | Model | Measure first · Сначала измерить |
|---|---|---|---|---|---|
| 004 | 4 | Foot · Лапа | [EN](print/SLAB.000000.004%20Foot.pdf) · [RU](print/%D0%A1%D0%9B%D0%90%D0%91.000000.004%20%D0%9B%D0%B0%D0%BF%D0%B0.pdf) | [STEP](print/SLAB.000000.004.step) | C13 plug height · высота вилки C13 |
| 005 | 5 | Slotted cover · Крышка с прорезями | [EN](print/SLAB.000000.005%20Slotted%20cover.pdf) · [RU](print/%D0%A1%D0%9B%D0%90%D0%91.000000.005%20%D0%9A%D1%80%D1%8B%D1%88%D0%BA%D0%B0%20%D1%81%20%D0%BF%D1%80%D0%BE%D1%80%D0%B5%D0%B7%D1%8F%D0%BC%D0%B8.pdf) | [STEP](print/SLAB.000000.005.step) |  |
| 006 | 6 | Solid cover · Крышка глухая | [EN](print/SLAB.000000.006%20Solid%20cover.pdf) · [RU](print/%D0%A1%D0%9B%D0%90%D0%91.000000.006%20%D0%9A%D1%80%D1%8B%D1%88%D0%BA%D0%B0%20%D0%B3%D0%BB%D1%83%D1%85%D0%B0%D1%8F.pdf) | [STEP](print/SLAB.000000.006.step) |  |
| 017 | 18 | Power key holder · Держатель кнопки | [EN](print/SLAB.000000.017%20Power%20key%20holder.pdf) · [RU](print/%D0%A1%D0%9B%D0%90%D0%91.000000.017%20%D0%94%D0%B5%D1%80%D0%B6%D0%B0%D1%82%D0%B5%D0%BB%D1%8C%20%D0%BA%D0%BD%D0%BE%D0%BF%D0%BA%D0%B8.pdf) | [STEP](print/SLAB.000000.017.step) | switch and keycap · переключатель и кейкап |
