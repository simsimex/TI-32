#include <graphx.h>
#include <keypadc.h>
#include <usbdrvce.h>
#include <string.h>
#include "descriptors.h"

static usb_device_t target;
static uint8_t config[256], id[18], tx[16], rx[16];
static bool lost, done, failed;
static size_t count;

static bool clear_pressed(void) {
    kb_Scan();
    return kb_IsDown(kb_KeyClear);
}

static void screen(const char *msg) {
    gfx_FillScreen(255);
    gfx_SetTextFGColor(0);
    gfx_PrintStringXY("TI-32 CE   /   USB echo", 8, 12);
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
        != USB_SUCCESS || lost || n != sizeof id || le16(id+10) != 0x32ce)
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
    screen("Testing 100 round trips");
    for (unsigned k=0; k<100; ++k) {
        memcpy(tx, "TI32", 4);
        tx[4] = (uint8_t)k;
        for (unsigned i=5; i<sizeof tx; ++i) tx[i]=(uint8_t)(k+37*i);
        if (!transfer(send,tx,sizeof tx) || count != sizeof tx) return "OUT failed or timed out";
        for (size_t pos=0; pos<sizeof rx; pos+=count)
            if (!transfer(recv,rx+pos,sizeof rx-pos)) return "IN failed or timed out";
        if (memcmp(tx,rx,sizeof tx)) return "Echo mismatch";
    }
    return "PASS   100 / 100 echoes";
}

int main(void) {
    gfx_Begin();
    gfx_SetDrawBuffer();
    const char *result = usb_Init(event,NULL,NULL,USB_DEFAULT_INIT_FLAGS) == USB_SUCCESS
        ? run() : "USB init failed";
    if (target) usb_UnrefDevice(target);
    usb_Cleanup();
    if (result) {
        screen(lost ? "Device disconnected" : result);
        while (!clear_pressed()) {}
    }
    gfx_End();
    return 0;
}
