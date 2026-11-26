"""5장(슬래시 코드·자리바꿈) 그림."""
import ch5
from ch5 import kb_panel, legend, R, C3, C5, LEG
from gen import svg_doc, save

BASS = "#2C2C2A"
_orig = ch5.role_color
ch5.role_color = lambda role: BASS if role == "B" else _orig(role)


def stack(name, panels, n, kw, extra_leg):
    b = ""
    for k, (t, f, tones) in enumerate(panels):
        b += kb_panel(40, 30 + k * 230, t, f, tones, n, kw)
    yl = 30 + len(panels) * 230 + 4
    b += legend(40, yl, extra_leg + LEG)
    save(name, svg_doc(80 + n * kw, yl + 26, b))


def grid(name, panels, n, kw, colw):
    b = ""
    for k, (t, f, tones) in enumerate(panels):
        b += kb_panel(40 + k * colw, 30, t, f, tones, n, kw)
    yl = 30 + 230 + 4
    b += legend(40, yl, LEG)
    save(name, svg_doc(80 + (len(panels) - 1) * colw + n * kw, yl + 26, b))


stack("ch5s_slash", [
    ("C/E", "베이스 E + C 코드(C·E·G)", [(4, "E", "B"), (12, "C", "R"), (16, "E", "3"), (19, "G", "5")]),
    ("D/F#", "베이스 F# + D 코드(D·F#·A)", [(6, "F#", "B"), (14, "D", "R"), (18, "F#", "3"), (21, "A", "5")]),
    ("Am/G", "베이스 G + Am 코드(A·C·E)", [(7, "G", "B"), (21, "A", "R"), (24, "C", "3"), (28, "E", "5")]),
], 17, 36, [(BASS, "베이스 음 (슬래시 뒤)")])

grid("ch5s_inversions", [
    ("기본형: C", "C · E · G (루트가 맨 아래)", [(0, "C", "R"), (4, "E", "3"), (7, "G", "5")]),
    ("1전위: C/E", "E · G · C (3도가 맨 아래)", [(4, "E", "3"), (7, "G", "5"), (12, "C", "R")]),
    ("2전위: C/G", "G · C · E (5도가 맨 아래)", [(7, "G", "5"), (12, "C", "R"), (16, "E", "3")]),
], 10, 26, 300)
print("done")
