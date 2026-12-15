// XIAO ESP32S3, Arduino-ESP32 3.x. USB-OTG (TinyUSB), all USB boot classes off.
#include <Arduino.h>
#include <USB.h>
#include <USBVendor.h>
#if !defined(CONFIG_IDF_TARGET_ESP32S3) || ARDUINO_USB_MODE
#error Select ESP32-S3 and USB-OTG (TinyUSB)
#endif
#if ARDUINO_USB_CDC_ON_BOOT || ARDUINO_USB_MSC_ON_BOOT || ARDUINO_USB_DFU_ON_BOOT
#error Disable USB CDC, MSC and DFU on boot for this single-interface test
#endif

USBVendor linkPort;
static uint8_t pending[64];
static size_t used, sent;

void setup() {
    USB.productName("TI32 CE bench echo");
    USB.PID(0x32ce); // Local bench identifier only. Do not ship this PID.
    linkPort.begin();
    USB.begin();
}

void loop() {
    // Echo bytes unchanged. Never consume more until the previous write drains.
    while (used < sizeof pending && linkPort.available()) {
        int b = linkPort.read();
        if (b < 0) break;
        pending[used++] = (uint8_t)b;
    }
    if (sent < used) {
        sent += linkPort.write(pending + sent, used - sent);
        linkPort.flush();
        if (sent == used) sent = used = 0;
    }
    delay(1);
}
