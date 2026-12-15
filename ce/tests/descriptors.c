#include <assert.h>
#include "../echo/src/descriptors.h"
int main(void) {
    uint8_t d[] = {9,2,32,0,1,1,0,128,50, 9,4,0,0,2,255,0,0,0,
                   7,5,0x84,2,64,0,0, 7,5,3,2,64,0,0};
    uint8_t in, out;
    assert(bulk_pair(d,sizeof d,&in,&out) && in==0x84 && out==3);
    for (size_t i=0;i<sizeof d;i++) {
        d[2]=(uint8_t)i;
        assert(!bulk_pair(d,i,&in,&out));
    }
    d[2]=32;
    d[27]=0x82;
    assert(!bulk_pair(d,32,&in,&out));
    d[27]=3;
    d[18]=0;
    assert(!bulk_pair(d,32,&in,&out));
    d[18]=7;
    d[14]=2;
    assert(!bulk_pair(d,32,&in,&out));
}
