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
#include "frame.h"
static uint8_t chart[WIDTH_PX*HEIGHT_PX], request[HEADER], response[MAX_REPLY];
static unsigned have, sent, total;
static uint32_t frame_crc;
void setup() {
    make_chart(chart);
    frame_crc=~update_crc(0xffffffffUL,chart,sizeof chart);
    USB.productName("TI32 CE chart");
    USB.PID(0x32cf);
    linkPort.begin();
    USB.begin();
}
void loop() {
    if (!linkPort.mounted()) { have=sent=total=0; delay(2); return; }
    while (!total && linkPort.available()>0) {
        int b=linkPort.read();
        if(b<0) break;
        request[have++]=(uint8_t)b;
        if(have<HEADER) continue;
        unsigned seq=request[8]+256U*request[9];
        if(!valid_packet(request,have,seq,false)) {
            memmove(request,request+1,HEADER-1);
            --have;
            continue;
        }
        have=0;
        memcpy(response+HEADER,chart+seq*BLOCK,BLOCK);
        if(seq==BLOCKS-1) put32(response+HEADER+BLOCK,frame_crc);
        packet(response,seq,true);
        total=HEADER+payload(seq);
    }
    if(total) {
        sent+=linkPort.write(response+sent,total-sent);
        linkPort.flush();
        if(sent==total) sent=total=0;
    }
    delay(1);
}
