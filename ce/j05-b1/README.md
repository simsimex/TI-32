# TI-32 CE • J05 B1 mechanical and routing prototype

**Do not order or remove J05 yet.** This is an independent design study for a TI-84 Plus CE with an openly mounted camera. It replaces the original mini-USB receptacle and deliberately allows the wide end to project through a supported side cover. It is a manual alternative to an automatic USB switch. Both charging and PC data require EXT mode. No firmware changes are needed to inspect this design.

## Assembly concept

1. Print Fit.svg at actual size. Check the 50 mm bar. With battery and cables disconnected, compare the 5 mm neck with the socket area and shell opening. The shoulder starts 5 mm from the tip. Verify the 0.8 mm rigid board clears nearby components and can lie flat. Allow room under the through holes for solder tails. Do not use this drawing as a drill guide.
2. Have a board repair technician confirm the pin sequence, shield anchors, pad centers and surrounding heights on the exact donor before any removal. The five underside lands are inaccessible to a normal iron after placement. Plan alignment, reflow, inspection and mechanical retention with the technician. The original socket anchor holes are not used. A supported side enclosure must carry insertion and cable loads independently of the five pads.
3. J2 and J3 use 0.85 mm nominal holes on 2.54 mm pitch with 1.60 mm copper diameter. Match actual wire gauge to the finished holes. Use the shortest practical USB data pair with adjacent return. Support both harnesses. J3 leads to a separate panel-mounted five-contact mini-AB service receptacle with appropriate shield termination and ESD protection. The receptacle, protection, enclosure and harness are outside this layout.
4. Populate S1A, S1C and S1B with one 3 × 4 straight male pin array at 2.54 mm pitch. The bridge takes one 2 × 4 female socket, soldered with mating face toward the main board. Nominal 1.0 mm finished header holes. Verify selected square pin diagonal, solder tails and stack height. Use a keyed housing that prevents sideways offset or 90-degree insertion. Never use four independent jumpers.
5. Disconnect all power including the battery before moving the bridge. Seat it fully over CE and EXT for service or CE and DEV for the controller. Leave it off for isolation of all four switched lines. Grounds remain common. The cap connects each column vertically. It provides no hot-plug sequencing, backfeed protection, interlock or automatic handover. A charging cable plugged in during DEV mode does not charge the CE.

## Net map

All rows read left to right in Overview.svg viewed through the top with the neck up. Verify the physical orientation against a known breakout. These numbers are design assumptions based on the earlier A0 study.

| Column | J1 underside | J2 device harness | J3 external harness |
|---|---|---|---|
| 1 | CE VBUS | Host bus sense through suitable interface | Socket VBUS |
| 2 | CE D− | Device D− | Socket D− |
| 3 | CE D+ | Device D+ | Socket D+ |
| 4 | CE ID | Host-role request via validated OTG harness | Socket ID |
| 5 | GND | GND | GND |

J2 is a USB interface, not five arbitrary XIAO GPIO connections. The ID signal belongs to the CE role circuit. The XIAO needs its own verified supply and compliant VBUS detection. Do not tie battery positive or a second 5 V source to J2 VBUS or feed 5 V into an ESP GPIO. Do not connect another USB host to the XIAO at the same time. This layout alone cannot power the camera or guarantee CE host operation.

## Review before manufacture

- Open both boards in KiCad. Refill the main ground zone with B and check the ground return, particularly near the narrow tip. The manually generated files use the KiCad 6 board syntax. Footprints are embedded. There is no linked schematic or production part selection.
- Run KiCad DRC with actual fabrication rules, including edge clearance, mask dams, finished holes and annular rings. Check the bare boards and each cap position against the net map. Check shorts with the cap absent and in both positions before applying power. Confirm external PC link, charging current, cable removal, device enumeration and sustained transfers on a spare unit. No controlled impedance, thermal, current or ESD validation has been done.
- Run python3 design.py to regenerate all outputs and ZIP. This overwrites local CAD edits. The script checks routed geometry and connectivity before zone fill. It does not validate the mechanical fit or substitute for KiCad DRC.

References — [Qnex mounting board description](https://www.cemetech.net/forum/viewtopic.php?t=19941), [published USB-C conversion](https://github.com/qnex0/ti84-usbc/releases), [Espressif USB device power](https://docs.espressif.com/projects/esp-iot-solution/en/latest/usb/usb_overview/usb_device_self_power.html). This draft uses the local A0 reference land dimensions. It does not reproduce the builder's unpublished switching design.
