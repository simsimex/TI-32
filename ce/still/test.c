#include "esp32_still/frame.h"
#include <assert.h>
#include <stdio.h>
int main(void) {
    uint8_t img[19200], p[MAX_REPLY], copy[19200];
    make_chart(img);
    assert(~update_crc(0xffffffffU,(const uint8_t*)"123456789",9)==0xcbf43926U);
    uint32_t all=~update_crc(0xffffffffU,img,sizeof img), crc=0xffffffffU;
    for(unsigned i=0;i<BLOCKS;i++) {
        packet(p,i,false);
        assert(valid_packet(p,HEADER,i,false));
        unsigned n=HEADER+payload(i);
        memcpy(p+HEADER,img+i*BLOCK,BLOCK);
        if(i==BLOCKS-1) put32(p+HEADER+BLOCK,all);
        packet(p,i,true);
        assert(valid_packet(p,n,i,true));
        assert(!valid_packet(p,n-1,i,true));
        assert(!valid_packet(p,n,i+1,true));
        for(unsigned j=0;j<n;j++) {
            p[j]^=1;
            assert(!valid_packet(p,n,i,true));
            p[j]^=1;
        }
        memcpy(copy+i*BLOCK,p+HEADER,BLOCK);
        crc=update_crc(crc,p+HEADER,BLOCK);
    }
    assert(!memcmp(img,copy,sizeof img) && get32(p+HEADER+BLOCK)==~crc);
    printf("480 blocks verified, CRC %08x\n",(unsigned)all);
}
