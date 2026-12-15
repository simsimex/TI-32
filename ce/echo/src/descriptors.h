#ifndef TI32_DESCRIPTORS_H
#define TI32_DESCRIPTORS_H
#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>

static inline unsigned le16(const uint8_t *p) {
    return p[0] | ((unsigned)p[1] << 8);
}

// Only accept a single vendor interface with two full-speed bulk endpoints.
// Walk descriptors by bLength; never cast the wire format to a padded struct.
static inline bool bulk_pair(const uint8_t *p, size_t n, uint8_t *in, uint8_t *out) {
    if (n < 9 || p[0] != 9 || p[1] != 2 || le16(p+2) != n || p[4] != 1) return false;
    bool vendor = false;
    uint8_t rx = 0, tx = 0;
    for (size_t i = 9; i < n; ) {
        const uint8_t *d = p+i;
        if (n-i < 2 || d[0] < 2 || d[0] > n-i) return false;
        if (d[1] == 4) {
            if (vendor || d[0] < 9 || d[3] || d[4] != 2 || d[5] != 0xff) return false;
            vendor = true;
        } else if (d[1] == 5) {
            if (!vendor || d[0] < 7 || (d[3]&3) != 2 || le16(d+4) != 64 ||
                !(d[2]&15) || (d[2]&0x70)) return false;
            uint8_t *slot = (d[2]&0x80) ? &rx : &tx;
            if (*slot) return false;
            *slot = d[2];
        }
        i += d[0];
    }
    if (!rx || !tx) return false;
    *in = rx;
    *out = tx;
    return true;
}
#endif
