#include <graphx.h>
#include <keypadc.h>

int main(void) {
    gfx_Begin();
    gfx_SetDrawBuffer();
    gfx_FillScreen(255);
    gfx_SetTextFGColor(0);
    gfx_PrintStringXY("TI-32 CE   /   Display ready", 16, 30);
    gfx_PrintStringXY("Press CLEAR to exit", 16, 60);
    gfx_SwapDraw();
    do { kb_Scan(); } while (!kb_IsDown(kb_KeyClear));
    gfx_End();
    return 0;
}
