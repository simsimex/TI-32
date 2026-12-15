# pip install tivars
# python3 source/build_camera.py   (from the repository root)
from pathlib import Path
from tivars.types import TIProgram
from tivars.models import TI_84P

root = Path(__file__).resolve().parent.parent
text = (root / "source/programs/CAMERA.8xp.txt").read_text()
prog = TIProgram(name="CAMERA")
prog.load_string(text, model=TI_84P)
prog.save(str(root / "source/programs/CAMERA.8xp"))

body = bytes(prog.data)
var = bytes([len(body) & 255, len(body) >> 8]) + body
rows = ["  " + ", ".join(f"0x{x:02x}" for x in var[i:i + 12]) + ("," if i + 12 < len(var) else "")
        for i in range(0, len(var), 12)]
(root / "esp32/launcher.h").write_text(
    "// Auto-generated from source/programs/CAMERA.8xp.txt (TI-84 Plus tokens).\n"
    "// DO NOT EDIT BY HAND. Edit the .txt and regenerate.\n//\n"
    "// This is the CAMERA TI-BASIC program. When the calculator\n"
    "// runs command 5, the firmware streams these bytes to the\n"
    "// calc as a program variable named 'CAMERA'.\n\n"
    "unsigned char __launcher_var[] = {\n" + "\n".join(rows) + "\n};\n"
    f"unsigned int __launcher_var_len = {len(var)};\n")
print(f"CAMERA: {len(body)} token bytes")
