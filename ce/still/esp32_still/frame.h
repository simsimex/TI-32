#pragma once
#include <stdint.h>
#include <stdbool.h>
#include <string.h>

// One outstanding request. All messages fit in a single short full-speed packet.
// TC v1, opcode, shot ID 1, sequence, length, CRC32, payload.
enum { WIDTH_PX=160, HEIGHT_PX=120, BLOCK=40, BLOCKS=480, HEADER=16, MAX_REPLY=60 };
static inline uint32_t update_crc(uint32_t crc, const uint8_t *p, unsigned n) {
    while(n--) {
        crc ^= *p++;
        for(unsigned i=0;i<8;i++) crc=(crc>>1)^((crc&1)?0xedb88320UL:0UL);
    }
    return crc;
}
static inline void put32(uint8_t *p,uint32_t v) {
    for(unsigned i=0;i<4;i++) { p[i]=(uint8_t)v; v>>=8; }
}
static inline uint32_t get32(const uint8_t *p) {
    uint32_t v=0;
    for(int i=3;i>=0;i--) v=(v<<8)|p[i];
    return v;
}
static inline unsigned payload(unsigned seq) { return BLOCK+(seq==BLOCKS-1?4:0); }
static inline uint32_t checksum(const uint8_t *p,unsigned n) {
    return ~update_crc(update_crc(0xffffffffUL,p,12),p+HEADER,n);
}
static inline void packet(uint8_t *p,unsigned seq,bool reply) {
    unsigned n=reply?payload(seq):0;
    p[0]='T'; p[1]='C'; p[2]=1; p[3]=reply?0x81:1;
    put32(p+4,1);
    p[8]=(uint8_t)seq; p[9]=(uint8_t)(seq>>8);
    p[10]=(uint8_t)n; p[11]=0;
    put32(p+12,checksum(p,n));
}
static inline bool valid_packet(const uint8_t *p,unsigned len,unsigned seq,bool reply) {
    unsigned n=reply?payload(seq):0;
    return seq<BLOCKS && len==HEADER+n && p[0]=='T' && p[1]=='C' && p[2]==1 &&
        p[3]==(reply?0x81:1) && get32(p+4)==1 && p[8]==(uint8_t)seq &&
        p[9]==(seq>>8) && p[10]==n && !p[11] && get32(p+12)==checksum(p,n);
}
static inline void make_chart(uint8_t *img) {
    static const uint8_t digits[4][5]={{2,6,2,2,7},{7,1,7,4,7},{7,1,7,1,7},{5,5,7,1,1}};
    for(unsigned y=0;y<HEIGHT_PX;y++) for(unsigned x=0;x<WIDTH_PX;x++) {
        unsigned u=x%80;
        unsigned gray=x*255U/159U;
        if(y>=44 && y<76) gray=((x/(1+(y-44)/8))&1)?255:0;
        if((u<14 && x<80) || (u>=66 && x>=80)) {
            unsigned dx=x<80?x:x-146, dy=y<60?y:y-102;
            if(dy<18) {
                gray=255;
                if(dx>=4 && dx<10 && dy>=4 && dy<14 &&
                  (digits[2*(y/60)+x/80][(dy-4)/2] & (4>>((dx-4)/2)))) gray=0;
            }
        }
        if(!x || !y || x==159 || y==119) gray=0;
        img[y*160+x]=(uint8_t)gray;
    }
}
