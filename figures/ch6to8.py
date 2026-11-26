"""6~8장 그림: 다이아토닉 사다리, 반음 시계, 세븐스 코드."""
import math
import ch5
from ch5 import kb_panel, legend, R, C3, C5
from gen import svg_doc, save, text, INK, MUTED, LINE

C7 = "#BA7517"  # 7도
_orig = ch5.role_color
ch5.role_color = lambda role: C7 if role == "7" else _orig(role)

QCOL = {"Major": "#185FA5", "minor": "#993556", "dim": "#5F5E5A",
        "maj7": "#185FA5", "7": "#0F6E56", "m7": "#993556", "m7♭5": "#5F5E5A"}
ROLE = [R, C3, C5, C7]


def ladder(name, chords, n_stack):
    """chords: (roman, name, quality, [notes bottom->top])"""
    cw, bh, gap, x0, y0 = 92, 34, 6, 30, 20
    b = ""
    for k, (rn, nm, q, notes) in enumerate(chords):
        x = x0 + k * cw
        for j in range(n_stack):
            y = y0 + (n_stack - 1 - j) * (bh + gap)
            c = ROLE[j]
            b += f'<rect x="{x + 8}" y="{y}" width="{cw - 16}" height="{bh}" rx="6" fill="{c}" opacity="0.14"/>'
            b += f'<rect x="{x + 8}" y="{y}" width="5" height="{bh}" rx="2" fill="{c}"/>'
            b += text(x + cw / 2 + 2, y + bh / 2, notes[j], 16, INK, 500)
        yb = y0 + n_stack * (bh + gap) + 6
        qc = QCOL[q]
        b += f'<rect x="{x + 8}" y="{yb}" width="{cw - 16}" height="40" rx="6" fill="{qc}"/>'
        b += text(x + cw / 2, yb + 20, nm, 17 if len(nm) < 6 else 14, "#FFFFFF", 600)
        b += text(x + cw / 2, yb + 62, rn, 16, INK, 500)
        b += text(x + cw / 2, yb + 86, q, 13, qc, 500)
    yl = y0 + n_stack * (bh + gap) + 6 + 122
    items = [(R, "루트 (Root)"), (C3, "3도 (3rd)"), (C5, "5도 (5th)")] + ([(C7, "7도 (7th)")] if n_stack == 4 else [])
    b += legend(x0 + 8, yl, items)
    save(name, svg_doc(x0 * 2 + len(chords) * cw, yl + 26, b))


def circle():
    names = ["C", "C#/D♭", "D", "D#/E♭", "E", "F", "F#/G♭", "G", "G#/A♭", "A", "A#/B♭", "B"]
    cx, cy, r = 260, 250, 175
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{LINE}" stroke-width="2"/>'
    pos = []
    for i, nm in enumerate(names):
        a = math.radians(-90 + i * 30)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        pos.append((x, y))
        white = "/" not in nm
        b += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="30" fill="{"#FFFFFF" if white else "#2C2C2A"}" '
              f'stroke="{INK}" stroke-width="1.5"/>')
        if white:
            b += text(x, y, nm, 18, INK, 600)
        else:
            a1, a2 = nm.split("/")
            b += text(x, y - 8, a1, 12, "#FFFFFF", 500) + text(x, y + 8, a2, 12, "#D3D1C7")
    # 예시 화살표: C -> D (+2), A -> B (+2)
    def arc(i, j, col):
        a1, a2 = math.radians(-90 + i * 30 + 9), math.radians(-90 + j * 30 - 9)
        rr = r - 52
        x1, y1 = cx + rr * math.cos(a1), cy + rr * math.sin(a1)
        x2, y2 = cx + rr * math.cos(a2), cy + rr * math.sin(a2)
        return (f'<path d="M{x1:.1f} {y1:.1f} A{rr} {rr} 0 0 1 {x2:.1f} {y2:.1f}" fill="none" stroke="{col}" '
                f'stroke-width="3" marker-end="url(#ah)"/>')
    b = (f'<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" '
         f'orient="auto"><path d="M1 1L8 5L1 9" fill="none" stroke="{R}" stroke-width="2"/></marker></defs>') + b
    b += arc(0, 2, R) + arc(9, 11, R) + arc(7, 9, R) + arc(5, 7, R)
    b += text(cx, cy - 14, "시계 방향 = 반음씩 위로", 15, INK, 500)
    b += text(cx, cy + 12, "예: C→D, F→G, G→A, A→B", 14, R, 500)
    b += text(cx, cy + 34, "(모두 반음 2개 위로)", 13, MUTED)
    save("ch7_circle", svg_doc(520, 520, b))


def sevenths():
    P = [
        ("Cmaj7", "1 · 3 · 5 · 7", [(0, "C", "R"), (4, "E", "3"), (7, "G", "5"), (11, "B", "7")]),
        ("C7", "1 · 3 · 5 · ♭7", [(0, "C", "R"), (4, "E", "3"), (7, "G", "5"), (10, "B♭", "7")]),
        ("Cm7", "1 · ♭3 · 5 · ♭7", [(0, "C", "R"), (3, "E♭", "3"), (7, "G", "5"), (10, "B♭", "7")]),
        ("Cm7♭5", "1 · ♭3 · ♭5 · ♭7", [(0, "C", "R"), (3, "E♭", "3"), (6, "G♭", "5"), (10, "B♭", "7")]),
    ]
    b = ""
    for k, (t, f, tones) in enumerate(P):
        b += kb_panel(40 + (k % 2) * 380, 30 + (k // 2) * 230, t, f, tones, 8, 40)
    yl = 30 + 2 * 230 + 4
    b += legend(40, yl, [(R, "루트 (Root)"), (C3, "3도 (3rd)"), (C5, "5도 (5th)"), (C7, "7도 (7th)")])
    save("ch8_sevenths_kb", svg_doc(800, yl + 26, b))


if __name__ == "__main__":
    ladder("ch6_diatonic_C", [
        ("I", "C", "Major", ["C", "E", "G"]), ("ii", "Dm", "minor", ["D", "F", "A"]),
        ("iii", "Em", "minor", ["E", "G", "B"]), ("IV", "F", "Major", ["F", "A", "C"]),
        ("V", "G", "Major", ["G", "B", "D"]), ("vi", "Am", "minor", ["A", "C", "E"]),
        ("vii°", "Bdim", "dim", ["B", "D", "F"]),
    ], 3)
    ladder("ch6_diatonic_G", [
        ("I", "G", "Major", ["G", "B", "D"]), ("ii", "Am", "minor", ["A", "C", "E"]),
        ("iii", "Bm", "minor", ["B", "D", "F#"]), ("IV", "C", "Major", ["C", "E", "G"]),
        ("V", "D", "Major", ["D", "F#", "A"]), ("vi", "Em", "minor", ["E", "G", "B"]),
        ("vii°", "F#dim", "dim", ["F#", "A", "C"]),
    ], 3)
    ladder("ch8_diatonic7_C", [
        ("Imaj7", "Cmaj7", "maj7", ["C", "E", "G", "B"]), ("ii7", "Dm7", "m7", ["D", "F", "A", "C"]),
        ("iii7", "Em7", "m7", ["E", "G", "B", "D"]), ("IVmaj7", "Fmaj7", "maj7", ["F", "A", "C", "E"]),
        ("V7", "G7", "7", ["G", "B", "D", "F"]), ("vi7", "Am7", "m7", ["A", "C", "E", "G"]),
        ("viiø7", "Bm7♭5", "m7♭5", ["B", "D", "F", "A"]),
    ], 4)
    circle(); sevenths(); print("done")
