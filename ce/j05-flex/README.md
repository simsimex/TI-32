# TI-32 CE · J05 flex adapter A0

**Engineering study • no fabrication release**  
This is a passive replacement for the original J05 socket. The 5 mm tongue solders to the vacant motherboard lands. The tail exits through the port opening to a supported pad bank in a visible external module. This design does not retain the factory socket, add automatic switching, or place the XIAO inside the original casing. It is a way to buy one professional fine-pitch joint installation and make the remaining wiring accessible. It is not a clip.

## What to review

- Open J05-A0.kicad_pcb in KiCad. The five routes are on B.Cu. Top markings identify the breakout. The generic 0.2 mm thickness is a planning value. Use the fabricator's actual flex stack. No solder paste apertures or automatic assembly are specified.
- Print fit.svg at 100% without page scaling. Verify the 20 mm bar with a ruler. Dry-fit a paper outline against the open, unpowered calculator. Check the port opening and shell ribs separately. Do not remove J05 simply to test the template.
- Run python3 design.py to regenerate the PCB and template. The script checks dimensions, segment chains and clearance by construction. It does not run KiCad DRC or model the USB link.

## Net schedule

| J1 bottom land | J2 plated hole | Signal | Function |
| --- | --- | --- | --- |
| 1 | 1 | VBUS | Role-dependent USB bus voltage. No battery connection. |
| 2 | 2 | D− | Negative USB data |
| 3 | 3 | D+ | Positive USB data |
| 4 | 4 | ID | OTG role selection, never permanently grounded on the flex |
| 5 | 5 | GND | Signal return |

Numbering follows the published J2 reference footprint, rotated to put the breakout toward the shell edge. It does not establish left/right order in a photograph. Verify on the actual unpowered donor with a five-pin breakout before removal. Shield anchors are mechanically separate and not part of this five-wire draft.

## Mechanical limits

J1 lands are 0.50 × 2.10 mm at 0.80 mm pitch. The center span is 3.20 mm. J2 holes are 0.85 mm nominal on 2.54 mm centers with 1.80 × 3.00 mm pads. Envelope is 14 × 29 mm. The neck stays 5 mm wide for 13 mm. The width, length and flare are design assumptions. Confirm the socket-to-case distance, anchor clearance, pad orientation, and case seam on this calculator. Support the far end on a rigid backing and clamp the insulated section independently of the solder joints. Deburr any opening and avoid folding at pad edges. No stiffener or strain relief is included in the bare-board price.

## What is still required

Use only one downstream connection at a time. A detachable service module must restore the external USB receptacle and its shield, ESD and strain relief for charging and PC transfers. A separate host module must handle OTG ID, VBUS isolation and appropriate hub or self-powered device behavior. Neither module is included. A USB-C conversion chip is unnecessary for this raw fan-out. Do not parallel a PC cable and the ESP32. Never inject the XIAO supply onto the calculator VBUS. The CE source-current limit is unverified.

First run the existing CE echo test with an external OTG adapter and a powered hub. Next validate the actual footprint and shell fit. Before fabrication, import into KiCad, run DRC with the vendor's flex rules, and have the shop review alignment, coverlay, access to the joints, return path, flex support and rework method. This draft does not have a ground plane or controlled differential impedance. Do not infer USB performance from continuity. Validate the data path, charging, host switching and disconnect behavior on a spare unit before using it in a finished product.

## Cost basis

14 × 29 mm = 406 square mm = 0.629 square inches. At $10 per square inch for three copies, the rectangular-area estimate is $6.29 before shipping, taxes or backing. Use the board house quote. A 1–2 hour rework allowance at $120/hour is $120–240. Add $15–40 for basic prototype hardware and consumables. These are planning allowances, not an installation quote. They exclude redesign, a replacement enclosure, the ESP32, camera, engineering work, and a second revision.

## References

- [Qnex board file, J2](https://github.com/qnex0/ti84-usbc/blob/main/ti84_usbc.kicad_pcb) — measured reference geometry only. This is an independent layout.
- [Cemetech builder discussion](https://www.cemetech.net/forum/viewtopic.php?t=19369) — hot-air replacement and OTG update.
- [OSH Park flex rules](https://docs.oshpark.com/services/flex/) — fabrication assumptions.
- [Espressif self-powered USB guidance](https://docs.espressif.com/projects/esp-iot-solution/en/latest/usb/usb_overview/usb_device_self_power.html).
