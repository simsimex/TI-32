# TI-32 engineering handoff and continuation prompt

**Project snapshot · December 12, 2026 · TI-84 Plus CE and TI-Nspire feasibility**

Use this document as the starting prompt for the next engineering session. You are working with Sam, a mechanical engineering student, on an embedded camera and calculator interface for supervised lab practice. Treat the repository as the source of truth for code and the bench log as the source of truth for hardware. A compiled binary, a forum demonstration and a successful test on this unit are three different kinds of evidence.

## Start here

Continue the TI-84 Plus CE build in this folder. The goal is a closed, serviceable calculator with internal electronics, an openly visible camera lens and capture indicator, and no loose adapter or external hub during normal use. A replacement rear cover is an option if the stock shell cannot accommodate the assembly. USB-C is optional. Preserve normal charging and PC transfers. The user wants to establish feasibility before paying for a PCB or risking the working calculator.

**First deliverable for the next engineer:** obtain a repeatable USB echo result with the existing CE and XIAO code, and measure the camera stack and shell in parallel. Work toward a still preview before attempting live video. Keep the Nspire work as a comparison until the user chooses a platform. Do not restart a broad hardware search unless a result changes a design decision.

Keep the working monochrome builds, server, launcher, PCB and credentials untouched. Put new CE work under this directory. If an Nspire port is selected, give it a separate project directory. Never copy secrets into the handoff, test logs, firmware examples or source control. Use a spare board for firmware tests.

## What is actually working

| Component | Evidence | Next proof |
| --- | --- | --- |
| Original TI-84 Plus | Owner reports functioning capture, AI replies, paging and history | Preserve as a reference unit |
| XIAO ESP32-S3 vendor echo | Arduino-ESP32 3.3.12 build succeeded. Compiler reported 339,659 bytes of program storage and 54,836 bytes of globals | Flash a spare XIAO and verify descriptors |
| CE native display and USB echo | Source and Makefiles exist. CE toolchain was unavailable during the first pass | Build both programs, transfer them and run on hardware |
| Descriptor parser | Host C tests passed for a valid descriptor, truncation, repeated direction, zero length and wrong class | Test real enumeration, hub and cable removal |
| A0 flex | Routed KiCad draft and basic geometric checks only | Superseded for the internal product. Do not order |
| A1 internal packaging | Cross-section, fit calculator and two bounding-box STL gauges | Measure actual lens, shell and cable clearance |
| Preview, send and answer UI | Specified below | No CE camera-to-server demonstration yet |

### Files worth opening first

- [Build instructions](README.md), [display demo](hello/src/main.c), [CE echo](echo/src/main.c), [USB descriptor parser](echo/src/descriptors.h), [XIAO echo](esp32_echo/esp32_echo.ino) and [host tests](tests/descriptors.c).
- [A0 design notes](j05-flex/README.md), [A0 PCB](j05-flex/J05-A0.kicad_pcb) and [printable fit template](j05-flex/fit.svg). The wide end is external. This is a reference for pad spacing only.
- [A1 enclosure study](internal-a1/index.html), [board gauge](internal-a1/XIAO-only.stl) and [standard stack gauge](internal-a1/Sense-stock.stl). Neither STL represents the exact wide-angle camera.
- Local-only files in the ignored out/ directory may include CE-J05.html, CE-wiring.html, CE-mount.html and esp32/esp32_echo.ino.bin. A fresh checkout may lack these. The A–E photo labels record positions only and do not identify electrical nets.
- Reference firmware [v3.33 OV5640](../esp32/esp32.ino), [v3.29 TWO](../esp32_two/esp32_two.ino) and [v3.28 OV2640](../esp32_ov2640/esp32_ov2640.ino). Server reference [model routes](../server/routes/chatgpt.mjs) and [study material loader](../server/routes/study.mjs).

## Existing prototype and the actual porting boundary

The original monochrome TI-84 Plus used a 2.5 mm link cable, ArTICL/CBL2 emulation and TI-BASIC Send/Get. D0 and D2 were TIP and RING. A command number plus arguments selected an operation. Results arrived through Str0. The 96-character pages kept six 16-column rows filled and prevented empty-string errors. Unsupported symbols caused conversion problems. The calculator waited on timers while HTTP blocked the microcontroller. These constraints explain the legacy text filters, launcher and polling workarounds. The CE requires a new transport and UI.

Preserve the useful parts of v3.33. The XIAO ESP32-S3 Sense uses OPI PSRAM, a 2.4 GHz antenna and an OV5640 with a wide-angle lens. It starts the sensor for a shot, settles exposure, runs autofocus, applies the sensor window and flips the image. It requests SXGA, copies the JPEG to PSRAM, returns the camera framebuffer and deinitializes the camera. Split captureAndPost at that boundary. Hold the original JPEG until explicit send, retake, cancellation or expiry. Reuse the Wi-Fi diagnostics and ten-entry LittleFS history logic after the USB path is stable. Preserve each unit's network identity. Do not apply OV5640 register settings to the OV2640.

## Recommended bench sequence

1. Record the exact model, rear hardware suffix and full OS version from 2nd → MEM → About. The photo appears to show an AD suffix. Verify it on the actual shell and record the PCB marking separately. OS and PCB revision are independent. Back up data before making changes. Confirm a supported native launch method and compatible libraries. Do not update the OS just to try the demo.
2. Install the [CE development toolchain](https://github.com/CE-Programming/toolchain/releases) and matching [runtime libraries](https://github.com/CE-Programming/libraries/releases). Build CEHELLO and CEECHO from the repository root using the commands below. Confirm CEHELLO draws text and CLEAR returns to the OS.
3. On a spare XIAO select USB-OTG TinyUSB, OPI PSRAM and disable CDC, MSC and DFU at boot. The sketch presents one vendor interface. Its local bench PID is 0x32CE. Do not use that arbitrary ID for a distributed product.
4. Connect the CE as USB host using a compatible mini-USB OTG host adapter, a self-powered hub with no upstream backfeed, and a USB-A to USB-C data cable to the XIAO. The ordinary computer cable alone does not establish which device is host. This is a temporary bench arrangement. Verify the CE can enumerate the chosen hub.
5. Run CEECHO with no unrelated peripherals. Record the exact message and whether 100 distinct 16-byte messages return intact. The demo looks for two 64-byte bulk endpoints, waits up to 20 seconds for a device and allows roughly three seconds per scheduled bulk transfer at 48 MHz. It selects the first eligible device and assumes one vendor interface. Test unplug, replug, cold boot and CLEAR. A disconnect currently ends the run. Relaunch to retest.
6. If enumeration fails, separate cable role, power, hub, boot interfaces, descriptor shape and PID. If OUT succeeds but IN stalls, inspect the device receive queue and flush. A parser test cannot confirm any of those hardware behaviors.

~~~sh
make -C ce/hello
make -C ce/echo
cc -std=c11 -Wall -Wextra -Werror ce/tests/descriptors.c -o /tmp/ti32-desc-test
/tmp/ti32-desc-test
arduino-cli compile --fqbn esp32:esp32:XIAO_ESP32S3:USBMode=default,CDCOnBoot=cdc,MSCOnBoot=default,DFUOnBoot=default,PSRAM=opi --output-dir ce/out/esp32 ce/esp32_echo
~~~

On the original Mac the CLI was bundled under /Applications/Arduino IDE.app/Contents/Resources/app/lib/backend/resources/arduino-cli. Quote this path when invoking it. Use [usbdrvce](https://ce-programming.github.io/toolchain/libraries/usbdrvce.html) for USB and [graphx](https://ce-programming.github.io/toolchain/libraries/graphx.html) for drawing. Leave timer 2 to usbdrvce. USB callbacks should not perform camera capture, flash writes or network requests.

## Camera, display and network milestones

**Test image.** First transfer a deterministic 160 × 120 grayscale pattern with marked corners, a ramp and fine lines. At one byte per pixel it is 19,200 bytes. At 320 × 240 indexed it is 76,800 bytes. A full RGB565 image takes 153,600 bytes. Prefer indexed display memory and bounded receive buffers on the CE. Keep the original JPEG and decode workspace on the ESP32. Measure frame time and CRC failures. Never display an incomplete frame as ready.

**Framing proposal.** After raw echo succeeds, add a 16-byte little-endian header with two magic bytes, version, opcode, 32-bit shot ID, 16-bit sequence, 16-bit payload length and CRC-32 over the first 12 bytes plus payload. Start with 1,024-byte payloads, one outstanding read, explicit byte offsets and bounded retries. Reassemble across USB packet boundaries. Use the shot and job IDs to reject stale actions and duplicate uploads. The echo sketch does not implement this protocol yet.

**Review workflow.** Capture → preview → lock → send. Retake discards the previous buffer. CLEAR cancels. Require key release between lock and send. Use a visible acquisition indicator. A 1280 × 1024 image fits at 150 × 120 without stretching before any quarter turn. Use actual oriented dimensions. Start with grayscale, reserve palette entries for UI, and include a zoomed crop to verify text. Swap buffers only after verifying the whole frame. Confirm with a network log that capture, review and retake produce zero uploads.

**Server.** The existing Express service accepts JPEG posts at /gpt/solve with optional question number n and ai=kimi. Claude is the usual default, with optional provider overrides. The old firmware encodes Kimi as 1000 plus the question number. The server can rotate again, defaulting to 270 degrees via IMAGE_ROTATE. Use an upright test marker to confirm what the model sees. Test first with a local mock, then with AI_PAUSED=1, OpenAI overrides disabled and Drive upload disabled on a test deployment. Pausing the model does not necessarily stop photo storage.

Preserve the reference formulas and worked examples, mode-specific formatting, answer history, follow-up provider selection and labeled ERROR KEY in intentional-error samples. The earlier prompt cleanup removed project and assessment descriptions and used numbered reference labels. It did not change the content visible in photographs. Verify actual responses separately. The existing server pads answers to 16 columns. Initially display them verbatim. A later CE response format should expose unpadded text before wrapForCalc, with local wrapping and scrolling. Global chatHistory, lastProvider and latest-job state can cross devices. Scope state by authenticated session and job before using two devices concurrently. No production server edits are part of the CE bench work.

## Internal hardware decision

The calculator in the photos is a TI-84 Plus CE. TI-32 is the project name. The opened rear view shows the mini-USB socket at the left edge of the board near the LCD ribbon. The close-up shows J05, five fine contacts and larger mechanical anchors. The black top trim is adjacent to the display backing. Ribs in the white shell consume space. A photograph does not establish free depth, electrical pin order or load capacity. The hand-probe reading on one contact varied from 1 to 4 ohms. It did not verify ground. No other pin mapping has been established on this unit.

**Mechanical decision.** The [Seeed mechanical reference](https://files.seeedstudio.com/wiki/XIAO/Seeed_Studio_XIAO_ESP32-S3_Series_Datasheet-26.11.3.pdf#page=82) gives a 21 × 17.8 mm board and nominal heights of 5 mm for the board and 15 mm for the standard Sense assembly. Measure the real wide-angle lens, flex bend, antenna cable, connector, adhesive and support stack. Measure the minimum free depth over the entire footprint, including ribs and screw bosses. Use the A1 study to estimate the extra cover depth. Do not force the case closed against the LCD or cell. Keep the battery door, reset, external data port and lens field of view usable. If the stock shell fails, quote a replacement rear cover before commissioning a custom board.

**Electrical decision.** Preserve normal PC and charging operation. A dual-use design must isolate the internal peripheral from the external computer connection. A USB data multiplexer such as the [TS3USB221A](https://www.ti.com/product/TS3USB221A) addresses the data pair only. Role selection, VBUS detection, reverse-current protection, power switching, disconnect sequence and reset behavior remain separate tasks. Keep data and its return path together. Do not parallel two USB hosts. See [Espressif's device guidance](https://docs.espressif.com/projects/esp-usb/en/latest/esp32s3/usb_device.html).

The bottom VCBAY contacts are associated with charging. A previous builder confirmed using VCBAY+ to charge the calculator from another supply. This does not prove it can power the camera. Neither the input rating on the case nor an older GPIO build establishes available current on this revision. Measure the XIAO separately under startup, autofocus, Wi-Fi association, upload and sleep. Record supply sag and peaks. No internal power tap has been approved by measurement.

**A0 disposition.** This passive draft uses reference lands of 0.50 × 2.10 mm on 0.80 mm centers, fanning out to 2.54 mm centers. Its 14 × 29 mm envelope exits the port. It requires removing J05, lacks an integrated replacement socket and has no switching or power management. The prior estimate of about $6.29 for three bare flex pieces came from [OSH Park's area rate](https://docs.oshpark.com/services/flex/). The earlier $141–286 allowance included estimated rework and incidentals. Neither price covers a finished internal design. No board order has been placed. A1 is a packaging study, not an updated PCB.

## What the TI-84 Plus CE builders actually established

| Source | Useful evidence | Limit for this build |
| --- | --- | --- |
| [Qnex's USB-C conversion](https://www.cemetech.net/forum/viewtopic.php?t=19369) and [published PCB releases](https://github.com/qnex0/ti84-usbc/releases) | Replacement connector board and later OTG support. The builder used hot air. | This repository covers the connector conversion. It does not supply the complete ESP32 integration. |
| [Qnex's ESP32-S3 integration](https://www.cemetech.net/forum/viewtopic.php?t=19941) | Custom mounting board plus compute board, USB vendor device, switching, CE C library, ESP-side image decoding, palette conversion, buffering and networking. | Strongest match for our USB architecture. The thread does not demonstrate our lens, power budget or mechanical fit. |
| [Page two, SkyGuy](https://www.cemetech.net/forum/viewtopic.php?t=19941&start=20) | A commenter reported finding RX/TX pads. | No matching revision, reproducible mapping, measurements or source were located. UART pins would not be equivalent to USB D+/D−. |
| [Dmalenke's build](https://www.cemetech.net/forum/viewtopic.php?t=18834), [I/O discussion](https://www.cemetech.net/forum/viewtopic.php?p=300265) and [assembly](https://github.com/dnmalenke/ESPCalc-Public/blob/main/Calc/esp.asm) | A revision C CE exchanged short algebra messages over software serial. Two early pads lifted. The final workaround used one signal. The code reserves 8,400 bytes for receive data. | Different hardware and transport. A 19,200-byte preview requires chunking. At the reported 393,701 baud receiving speed, 8N1 would take at least 0.49 seconds per raw thumbnail before overhead. No camera test was reported. |
| [Pico W proposal](https://www.cemetech.net/forum/viewtopic.php?t=19904) | Qnex confirmed TinyUSB and ESP-IDF dependencies in replies. | No completed Pico W implementation was located. The suggested CE current limit was speculative. |
| [lwIP-CE Wi-Fi bridge](https://github.com/alessiodam/lwIP-CE-WiFi-bridge) | A separate example of networking over a CE USB link. | It does not establish an internal camera interface or alternate pad map. |

No exact motherboard schematic, confirmed alternate USB test pads, or permanent clip-on J05 adapter was established. Avoid more searches for generic breakouts unless they solve the measured packaging constraint.

## TI-Nspire CX and CX II comparison

**A camera preview can work without internet. A cloud answer needs a network path.** The ESP32-S3 already includes Wi-Fi, so an additional Wi-Fi chip is unnecessary if we keep the XIAO. Removing the XIAO also removes our camera controller, JPEG buffer and network client. The Nspire itself does not supply a verified general-purpose Wi-Fi connection for this design.

- [Cemetech thread 20891](https://www.cemetech.net/forum/viewtopic.php?t=20891) is the most relevant Nspire forum result. FusionTechWorks described an external USB-connected ESP32 module for CX and CX II in February 2026. Its original post points to an older generation. [The current nternet-Link repository](https://github.com/nspired-Hackers/nternet-Link) separates the generations. V2 was an external ESP32-C3 link. V3 introduced an ESP32-S3 and camera with a proxy. V4 describes a framed USB-serial protocol, a Lua UI, a simulator and separate camera and chat boards.
- **Read the status notes before relying on V4.** The [V4 README](https://github.com/nspired-Hackers/nternet-Link/blob/main/v4/README.md) lists custom layout completion, calculator UI porting and first hardware bring-up as pending. The [PCB notes](https://github.com/nspired-Hackers/nternet-Link/blob/main/v4/hardware/PCB-DESIGN.md) name the OV5640, ESP32-S3 and USB bridge and flag unresolved camera-board issues with USB ID, VBUS sensing, reset and regulator output capacitance. Do not order those files on the strength of the simulator or the repository headline.
- [Nspire-live-camera](https://github.com/paaracetamol/Nspire-live-camera) documents an ESP32-CAM sending compressed 36-color images to an Nspire CX display. Its author lists AI photo chat and further performance work as unfinished. This is evidence for image transfer, not for an internally fitted CX II camera or document readability.
- [NspireAI](https://github.com/TypeThe0ry/NspireAI) uses an Ndless program on a CX II and a Python bridge on a USB-connected computer. The computer handles the internet request and renders output. This is the best reference if a tether is acceptable. Adding a computer-connected camera is a separate engineering task. The repository does not establish direct camera support on the calculator.
- [TI Navigator documentation](https://education.ti.com/html/eguides/nspire/EG_Nspire/EN/content/m_nav_setup/m_nav_setup.HTML) describes separate wireless accessories for classroom networking. [Cemetech's wireless internet discussion](https://www.cemetech.net/forum/viewtopic.php?t=19590&view=next) explores possibilities but does not establish a working built-in network route. No verified plug-and-play USB webcam solution for a stock CX or CX II was found.

**Platform decision.** For an untethered unit, keep the S3 and OV5640 and prove the existing CE link first. For a computer-assisted experiment, investigate an Nspire CX II plus a USB host bridge and a separate computer camera. Before purchasing any Nspire, confirm exact model, OS, available runtime and how its application sends and receives data. CE binaries, usbdrvce and the Nspire Lua or Ndless environments are not interchangeable. A change of calculator does not establish more usable internal clearance.

## What to return after the next session

Give Sam the result first. Provide exact build versions, changed files, bench readings, unresolved assumptions and one next test. Label a hardware test as pending when only a simulation or compilation succeeded. If a physical measurement is necessary, ask for the one measurement that changes the decision. Do not ask Sam to probe closely spaced J05 pins again when the same question can be answered with a breakout or passive fit gauge.

| Bench record | Initial status |
| --- | --- |
| Exact CE OS / confirmed PCB revision | Pending |
| CEHELLO build and CLEAR exit | Pending |
| CEECHO build, actual hub, cable, 100/100, disconnect | Pending |
| 160 × 120 CRC and measured transfer time | Pending |
| Actual OV5640 stack and minimum free depth | Pending |
| Peak current, voltage sag and sleep draw | Pending |
| Preview matches upload, no network before Send | Pending |
| Charging and PC transfers after integration | Pending |
