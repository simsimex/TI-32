#include <graphx.h>
#include <keypadc.h>
#include <usbdrvce.h>
#include <string.h>
#include "../../echo/src/descriptors.h"
#include "../esp32_still/frame.h"

static usb_device_t target;
static uint8_t config[256], id[18], tx[16], rx[MAX_REPLY];
static bool ready;
static uint8_t frame[WIDTH_PX*HEIGHT_PX];
static bool lost, done, failed;
static size_t count;

static bool clear_pressed(void) {
    kb_Scan();
    return kb_IsDown(kb_KeyClear);
}

static void screen(const char *msg) {
    gfx_FillScreen(255);
    gfx_SetTextFGColor(0);
    gfx_PrintStringXY("TI-32 CE   /   USB chart", 8, 12);
    gfx_PrintStringXY(msg, 8, 48);
    gfx_PrintStringXY("CLEAR exits", 8, 210);
    gfx_SwapDraw();
}

static usb_error_t event(usb_event_t e, void *data, void *user) {
    (void)user;
    if (e == USB_DEVICE_CONNECTED_EVENT && !(usb_GetRole() & USB_ROLE_DEVICE))
        return usb_ResetDevice(data);
    if ((e == USB_DEVICE_DISCONNECTED_EVENT || e == USB_DEVICE_DISABLED_EVENT)
        && data == target) lost = true;
    return USB_SUCCESS;
}

static usb_error_t complete(usb_endpoint_t ep, usb_transfer_status_t status,
                            size_t bytes, void *user) {
    (void)ep;
    (void)user;
    failed = status != USB_TRANSFER_COMPLETED;
    count = failed ? 0 : bytes;
    done = true;
    return USB_SUCCESS;
}

// On failure the caller immediately performs USB cleanup before reusing RAM.
static bool transfer(usb_endpoint_t ep, uint8_t *buf, size_t len) {
    done = false;
    uint32_t start = usb_GetCycleCounter();
    if (lost || usb_ScheduleTransfer(ep, buf, len, complete, NULL) != USB_SUCCESS)
        return false;
    while (!done) {
        if (usb_HandleEvents() != USB_SUCCESS || lost || clear_pressed() ||
            (uint32_t)(usb_GetCycleCounter()-start) >= 3UL*48000000UL) return false;
    }
    return !failed && !lost && count > 0 && count <= len;
}

static const char *run(void) {
    screen("Attach powered hub and XIAO");
    uint32_t start = usb_GetCycleCounter();
    while (!target) {
        if (clear_pressed()) return NULL;
        if (usb_HandleEvents() != USB_SUCCESS) return "USB event error";
        if ((uint32_t)(usb_GetCycleCounter()-start) > 20UL*48000000UL)
            return (usb_GetRole() & USB_ROLE_DEVICE) ? "Check OTG host cable" : "No device found";
        if (!(usb_GetRole() & USB_ROLE_DEVICE)) {
            usb_device_t d = usb_FindDevice(NULL, NULL, USB_SKIP_HUBS | USB_SKIP_DISABLED);
            if (d) target = usb_RefDevice(d);
        }
    }
    size_t n = 0;
    if (usb_GetDescriptor(target, USB_DEVICE_DESCRIPTOR, 0, id, sizeof id, &n)
        != USB_SUCCESS || lost || n != sizeof id || le16(id+10) != 0x32cf)
        return "Check sketch and PID";
    if (usb_GetDescriptor(target, USB_CONFIGURATION_DESCRIPTOR, 0, config, 9, &n)
        != USB_SUCCESS || lost || n != 9) return "No configuration";
    size_t total = le16(config+2);
    uint8_t in, out;
    if (total < 9 || total > sizeof config ||
        usb_GetDescriptor(target, USB_CONFIGURATION_DESCRIPTOR, 0, config, total, &n)
        != USB_SUCCESS || lost || n != total || !bulk_pair(config,n,&in,&out))
        return "Check USB boot classes";
    if (usb_SetConfiguration(target, (const usb_configuration_descriptor_t *)config, n)
        != USB_SUCCESS || lost) return "Configuration failed";
    usb_endpoint_t send = usb_GetDeviceEndpoint(target, out);
    usb_endpoint_t recv = usb_GetDeviceEndpoint(target, in);
    if (!send || !recv) return "Bulk endpoints missing";
    screen("Receiving grayscale chart");
    uint32_t crc=0xffffffffUL;
    for(unsigned seq=0;seq<BLOCKS;seq++) {
        packet(tx,seq,false);
        unsigned n=HEADER+payload(seq);
        for(unsigned retry=0;;retry++) {
            if(!transfer(send,tx,sizeof tx) || count!=sizeof tx) return "OUT failed";
            for(unsigned pos=0;pos<n;pos+=count)
                if(!transfer(recv,rx+pos,n-pos)) return "IN failed";
            if(valid_packet(rx,n,seq,true)) break;
            if(retry==2) return "Block check failed";
        }
        memcpy(frame+seq*BLOCK,rx+HEADER,BLOCK);
        crc=update_crc(crc,rx+HEADER,BLOCK);
    }
    if(get32(rx+HEADER+BLOCK)!=~crc) return "Frame check failed";
    ready=true;
    return NULL;
}

static void show_chart(const uint8_t *frame) {
    static uint16_t gray[256];
    for(unsigned i=0;i<256;i++) {
        unsigned g=i>>3;
        gray[i]=(uint16_t)((g<<10)|(g<<5)|g|((i&4)<<13));
    }
    gfx_SetPalette(gray,sizeof gray,0);
    uint8_t *dst=(uint8_t *)gfx_vbuffer;
    for(unsigned y=0;y<120;y++) {
        for(unsigned x=0;x<160;x++) {
            dst[2*x]=dst[2*x+1]=*frame++;
        }
        memcpy(dst+320,dst,320);
        dst+=640;
    }
    gfx_SwapDraw();
}

int main(void) {
    gfx_Begin();
    gfx_SetDrawBuffer();
    const char *result="USB init failed";
    if(usb_Init(event,NULL,NULL,USB_DEFAULT_INIT_FLAGS)==USB_SUCCESS) {
        result=run();
        if(target) usb_UnrefDevice(target);
        usb_Cleanup();
    }
    if(result) screen(lost?"Device disconnected":result);
    else if(ready) show_chart(frame);
    while(!clear_pressed()) {}
    gfx_End();
    return 0;
}
