# TI-32 CE | External camera prototype

Target hardware is the TI-84 Plus CE and a visibly mounted XIAO ESP32-S3 Sense. The CE build is independent. No legacy sketch, launcher, PCB, credentials or server routes are required for milestones 1–3. Use a spare board for echo. Flashing replaces the application on that board.

## Architecture

```mermaid
flowchart TD
    A[CE keys and graphx UI] -->|Capture or retake| B[CE usbdrvce host]
    B <-->|Vendor bulk via powered USB hub| C[XIAO TinyUSB device]
    C -->|Capture| D[External OV5640]
    D -->|Original JPEG| E[PSRAM shot buffer]
    E -->|Downscale| F[Grayscale preview]
    F -->|Rows via XIAO and USB| A
    A -->|Lock shot ID| G[Review]
    G -->|Retake and discard| B
    G -->|Explicit send for same ID| H[XIAO WiFi worker]
    E -->|Locked bytes only| H
    H -->|HTTPS| I[Existing Render server]
    I <-->|Question and response| J[Selected provider]
    I -->|Answer| H
    H -->|USB chunks| A
```

Start with captured stills. The camera can shut down immediately, the USB bus stays available, and the reviewed image corresponds to the upload. A continuous stream trades away those advantages and needs thermal and throughput measurements first.

## 1. Verify the native runtime

Record the full model and OS build from 2nd → MEM → About before changing anything. Back up calculator data. The C compiler runs on a computer. The OS affects native program launch on the CE. TI-BASIC and the Python app cannot run this USB host code.

| OS | Native launch decision |
| --- | --- |
| 5.4 and earlier | Use the existing native launch facility with Asm( where required. Check library compatibility on very old builds. |
| 5.5 family | Check the complete build. Treat 5.5.1 and later as restricted. Verify 5.5.0 separately before assuming support. |
| 5.6 through 5.8.4 | TI removed the official ASM path. The community arTIfiCE project lists v2 for these versions. |
| 5.8.5 | The project lists v3 specifically for this OS. |
| Other or managed OS | Confirm support for the exact build with the lab before changing OS. CEmu can test the UI in the meantime. |

Do not update merely to try the demo. TI says updates cannot be downgraded. Use the [CE toolchain release](https://github.com/CE-Programming/toolchain/releases) for your host, put its bin directory on PATH and install the matching [CE libraries](https://github.com/CE-Programming/libraries/releases) on the calculator via TI Connect CE. Use a lab-approved native launcher. [TI OS notes](https://education.ti.com/en/software/details/en/158B7669E4C0493A84D33D9A22FDBD3C/ti-84plusceoperatingsystem) and [launcher compatibility](https://github.com/YvanTT/arTIfiCE).

From the repository root run `make -C ce/hello`. Transfer bin/CEHELLO.8xp from that project and launch it. Confirm readable text and CLEAR returning to the OS. A missing library message is a runtime installation issue. A program that cannot start at all should be resolved before USB work.

## 2. Prove the link

The CE is the USB host. The XIAO is a full-speed vendor device with one bulk OUT and one bulk IN endpoint. This uses the CE host driver and the Arduino core's USBVendor class. The opposite arrangement would require a switched, protected 5 V host rail on the XIAO, a host stack and CE device descriptors. It remains an option if the CE cannot reliably operate the hub.

1. Build with `make -C ce/echo` and transfer ce/echo/bin/CEECHO.8xp over the ordinary PC cable. Disconnect the PC.
2. Open esp32_echo/esp32_echo.ino with Arduino-ESP32 3.3.12, XIAO_ESP32S3, USB-OTG (TinyUSB), USB CDC/MSC/DFU on boot all disabled, OPI PSRAM. Alternatively run the following from the repository root with arduino-cli on PATH.

   ```sh
   arduino-cli compile --fqbn esp32:esp32:XIAO_ESP32S3:USBMode=default,CDCOnBoot=cdc,MSCOnBoot=default,DFUOnBoot=default,PSRAM=opi --output-dir ce/out/esp32 ce/esp32_echo
   ```

3. Upload to a spare XIAO over USB-C from the IDE. The serial port can disappear after boot. For another upload, hold BOOT while resetting the board, release BOOT and reselect the bootloader port. The sketch uses a local test PID of 0x32CE under the board default VID. No VID/PID assignment is claimed. Use an assigned pair before distribution.
4. Use a CE-compatible mini-USB OTG host adapter with the ID pin grounded, then a self-powered USB 2.0 hub with upstream backfeed protection, then a USB-A to USB-C **data** cable to the XIAO. A normal PC mini-B cable selects the wrong CE role. Leave other peripherals off the hub. Power the hub first, launch CEECHO, then attach the hub to the CE within 20 seconds. Confirm the hub actually enumerates on this CE.
5. Expect PASS after 100 distinct 16-byte binary round trips. Each contains TI32, a sequence byte and eleven pattern bytes. The CE checks every byte, tolerates fragmented replies and pumps USB events while waiting. Each scheduled bulk transfer has a three-second deadline at 48 MHz. Descriptor setup uses synchronous library calls. CLEAR exits. A cable pull should end the test. Power-cycle the XIAO and relaunch after an interrupted run.

The CE discovers endpoint addresses from the descriptors. It requires one vendor interface, two 64-byte bulk endpoints and the test PID. Extra boot interfaces cause rejection. A failure before configuration points to role, power, cable or descriptors. OUT success followed by IN timeout points to the device receive queue or flush. The demo uses the default usbdrvce heap and reserves timer 2 for USB. No camera, WiFi or model calls occur in echo.

Host parser check from the repo root, using a C11 compiler:

```sh
cc -std=c11 -Wall -Wextra -Werror ce/tests/descriptors.c -o /tmp/ti32-desc-test
/tmp/ti32-desc-test
```

## 3. Render a deterministic test image

Replace echo only in a future CE sketch. Start with a 160 × 120 grayscale ramp, numbered corners, fine lines and a black border. Send 19,200 bytes and compare a whole-frame CRC before swapping buffers. Measure elapsed time and check orientation, row stride and all four corners. Repeat after unplugging halfway. Never show a partial frame as ready.

For the next protocol, define a 16-byte little-endian header. Bytes 0–1 are ASCII TC, byte 2 version 1, byte 3 opcode, bytes 4–7 shot ID, 8–9 sequence, 10–11 payload length and 12–15 CRC-32/ISO-HDLC over bytes 0–11 followed by payload. Cap payloads at 1,024 bytes. Reassemble by length across USB packets. Use explicit transfer lengths or agreed short-packet termination. Do not use a USB packet boundary as a message delimiter.

The CE requests one block at a time by shot ID and byte offset. Accept only the expected sequence and length. Re-request the same offset on CRC failure, at most twice. Treat SEND as idempotent by shot ID and job ID. On uncertain upload status ask for job state before retrying. Keep all wireless work off the USB servicing loop. Echo deliberately tests raw bytes before adding this protocol.

## 4. Preview and lock a real shot

Start from the behavior of esp32/esp32.ino v3.33 in a separate CE build. Split captureAndPost after copying the JPEG into PSRAM and releasing the camera framebuffer, before opening HTTP. Hold one immutable JPEG, assign a shot ID, then decode a scaled preview on the S3. Check PSRAM and largest free block at startup. Fail cleanly if the copy will not fit. Use fixed internal USB staging buffers, a reusable decoder workspace and PSRAM for the JPEG and preview. Release the JPEG on discard, cancellation, expiry or completed upload. Cap the lifetime of an abandoned shot.

The main build requests SXGA (1280 × 1024). Use actual frame dimensions and fit without stretching. A landscape SXGA frame fits as 150 × 120 inside 160 × 120 or 300 × 240 inside 320 × 240. At 320 × 216 with a 24-pixel footer it fits as 270 × 216. The server defaults to an additional 270-degree rotation unless IMAGE_ROTATE overrides it. Confirm with an upright marker and match the preview to the effective server orientation. Do not rotate the uploaded bytes a second time.

| Buffer | Bytes | Placement |
| --- | ---: | --- |
| 160 × 120 indexed | 19,200 | S3 PSRAM, optional CE thumbnail |
| 320 × 240 indexed | 76,800 | Stream to graphx back buffer |
| 320 × 240 RGB565 | 153,600 | Avoid as an extra CE allocation |
| Two indexed display pages | 153,600 | CE display RAM managed by graphx |
| Answer and receive staging | 8,192 + 1,040 | Static CE storage, page longer answers |

Use JPEG decoder scaled output or block callbacks, then area-average luminance to retain thin strokes. Start with 32 neutral gray levels, no dithering, and reserve separate palette indices for controls. Use graphx palette conversion and gfx_SetPalette. Draw rows into gfx_vbuffer after gfx_SetDrawBuffer, wait for a prior swap before direct writes, draw the footer, then gfx_SwapDraw. Restore the OS with gfx_End. Avoid a second full image in user RAM. For legibility add a 1:1 crop requested from the retained JPEG. A thumbnail checks framing but cannot prove small labels are readable.

Use keypadc edge detection. ENTER captures, 2nd locks, DEL discards and retakes, ENTER on the locked screen sends, CLEAR cancels. Require release before accepting the next action. Reject stale IDs. Keep the visible camera and on-screen capture indicator active during acquisition. Verify that capture, preview, lock and retake generate zero network uploads.

## 5. Send only after confirmation

Reuse the existing JPEG POST /gpt/solve with optional n and ai=kimi in an isolated test deployment. First exercise Claude or Kimi with AI_PAUSED=1, OpenAI overrides off and Drive upload disabled. The pause flag alone does not disable Drive. Confirm the paused response, then run one known practice problem and compare the numerical answer and units. Show progress while polling the S3 worker. Scroll with up/down and page with left/right. Wrap by measured glyph width and retain paragraphs.

The existing server returns 16-character padded lines and also requests short text in its prompts. For an initial compatibility test display those rows verbatim. Do not infer the original paragraphs by removing spaces. For the full CE view, plan a separate response option returning unpadded text before wrapForCalc and CE-specific length instructions. Isolate history, provider, latest job and photo by authenticated session before running two devices together. The existing global LATEST reply can belong to another unit. Verify this with two interleaved requests. No server changes are included here.

## Hardware and reuse notes

- Use the powered hub for the bench. No verified CE source-current limit was found. Seeed lists an image-capture peak near 366 mA at 3.8 V for a Sense configuration. That is not a measurement of this OV5640 with WiFi. Budget a regulated 5 V, 1 A source for the XIAO branch as design headroom, verify the actual port rating, and measure voltage sag and peak current during AF, association and upload. A USB 2.0 port does not automatically grant 1 A. For a standalone design use a separately regulated supply with VBUS sensing and backfeed isolation. Do not join independent 5 V outputs or reuse the AAA wiring.
- Carry over the main board's WiFi selection and diagnostics, autofocus, exposure, sensor zoom, cold capture and LittleFS history logic. Recheck orientation, antenna position and PSRAM. TWO v3.29 has its own network identity and camera tuning. The v3.28 OV2640 branch uses UXGA and needs its own sensor profile. Do not copy credentials or flash a backup for this test.
- Replace ArTICL/CBL2, TIP/RING wiring, Send/Get, launcher injection, blocking wait timers and fixed 96-character paging. Keep the existing launcher and old sketches available for the monochrome units.

[usbdrvce host API](https://ce-programming.github.io/toolchain/libraries/usbdrvce.html) · [graphx](https://ce-programming.github.io/toolchain/libraries/graphx.html) · [Arduino USBVendor example](https://github.com/espressif/arduino-esp32/blob/master/libraries/USB/examples/USBVendor/USBVendor.ino) · [Espressif USB device power](https://docs.espressif.com/projects/esp-idf/en/v5.0/esp32s3/api-reference/peripherals/usb_device.html) · [Seeed power figures](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/)
