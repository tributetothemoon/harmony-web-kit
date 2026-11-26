"""5장 그림: 트라이어드/sus 코드 키보드 패널, 베이스·기타 코드톤 모양 패널."""
from gen import text, save, INK, MUTED, LINE, svg_doc, text_width

R, C3, C5, CO = "#D85A30", "#1D9E75", "#534AB7", "#5F5E5A"
WSEMI = [0, 2, 4, 5, 7, 9, 11]
WN = ["C", "D", "E", "F", "G", "A", "B"]


def role_color(role):
    return {"R": R, "3": C3, "5": C5}.get(role, CO)


def kb_panel(ox, oy, title, formula, tones, n=8, kw=40):
    """tones: list of (semitone from C, label, role)"""
    kh, bw, bh = 130, kw * 0.65, 80
    b = text(ox + n * kw / 2, oy, title, 17, INK, 500)
    y0 = oy + 22
    for i in range(n):
        b += (f'<rect x="{ox + i * kw}" y="{y0}" width="{kw}" height="{kh}" rx="3" '
              f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.2"/>')
    for i in range(n - 1):
        if i % 7 in (0, 1, 3, 4, 5):
            cx = ox + (i + 1) * kw
            b += f'<rect x="{cx - bw / 2}" y="{y0}" width="{bw}" height="{bh}" rx="2" fill="{INK}"/>'
    for s, lab, role in tones:
        o, r = divmod(s, 12)
        if r in WSEMI:
            x, y = ox + (o * 7 + WSEMI.index(r)) * kw + kw / 2, y0 + kh - 22
        else:
            x, y = ox + (o * 7 + WSEMI.index(r - 1) + 1) * kw, y0 + bh - 16
        c = role_color(role)
        b += f'<circle cx="{x}" cy="{y}" r="14" fill="{c}" stroke="#FFFFFF" stroke-width="2"/>'
        b += text(x, y, lab, 12 if len(lab) > 1 else 14, "#FFFFFF", 500)
    b += text(ox + n * kw / 2, y0 + kh + 22, formula, 15, MUTED, 500)
    return b


def legend(x, y, items):
    b, cx = "", x
    for c, lab in items:
        b += f'<circle cx="{cx + 8}" cy="{y}" r="8" fill="{c}"/>'
        b += text(cx + 22, y, lab, 14, INK, 400, "start")
        cx += 44 + text_width(lab, 14)
    return b


LEG = [(R, "루트 (Root)"), (C3, "3도 (3rd)"), (C5, "5도 (5th)")]


def triads():
    panels = [
        ("C (Major)", "1 · 3 · 5", [(0, "C", "R"), (4, "E", "3"), (7, "G", "5")]),
        ("Cm (minor)", "1 · ♭3 · 5", [(0, "C", "R"), (3, "E♭", "3"), (7, "G", "5")]),
        ("Cdim (diminished)", "1 · ♭3 · ♭5", [(0, "C", "R"), (3, "E♭", "3"), (6, "G♭", "5")]),
        ("Caug (augmented)", "1 · 3 · #5", [(0, "C", "R"), (4, "E", "3"), (8, "G#", "5")]),
    ]
    b = ""
    for k, (t, f, tones) in enumerate(panels):
        ox, oy = 40 + (k % 2) * 380, 30 + (k // 2) * 230
        b += kb_panel(ox, oy, t, f, tones)
    yl = 30 + 2 * 230 + 4
    b += legend(40, yl, LEG)
    save("ch5_triads_kb", svg_doc(800, yl + 26, b))


def sus():
    panels = [
        ("Csus4", "1 · 4 · 5", [(0, "C", "R"), (5, "F", "4"), (7, "G", "5")]),
        ("Csus2", "1 · 2 · 5", [(0, "C", "R"), (2, "D", "2"), (7, "G", "5")]),
    ]
    b = ""
    for k, (t, f, tones) in enumerate(panels):
        b += kb_panel(40 + k * 380, 30, t, f, tones)
    yl = 30 + 230 + 4
    b += legend(40, yl, LEG[:1] + [(CO, "4도·2도 (4th·2nd, 3도 대신)")] + LEG[2:])
    save("ch5_sus_kb", svg_doc(800, yl + 26, b))


def fb_panel(ox, oy, title, marks):
    """베이스 A·D·G 줄(기타 5·4·3번줄과 같음), 1~6프렛. marks: (string 0=G..2=A, fret, label, role)"""
    fw, sg, frets = 46, 34, 6
    strings = ["G", "D", "A"]
    b = text(ox + 3 * fw + 14, oy, title, 16, INK, 500)
    y0 = oy + 26
    h = y0 + sg * 2
    xn = ox + 24
    b += f'<rect x="{xn - 3}" y="{y0}" width="5" height="{h - y0}" fill="{INK}"/>'
    for f in range(1, frets + 1):
        x = xn + f * fw
        b += f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{h}" stroke="{LINE}" stroke-width="1.5"/>'
        b += text(x - fw / 2, h + 20, f, 11, MUTED)
    for i, s in enumerate(strings):
        y = y0 + i * sg
        b += f'<line x1="{xn}" y1="{y}" x2="{xn + frets * fw + 8}" y2="{y}" stroke="{MUTED}" stroke-width="{1.2 + i}"/>'
        b += text(ox + 6, y, s, 12, MUTED)
    for si, f, lab, role in marks:
        x, y = xn + (f - 0.5) * fw, y0 + si * sg
        b += f'<circle cx="{x}" cy="{y}" r="14" fill="{role_color(role)}"/>'
        b += text(x, y, lab, 11 if len(lab) > 2 else 12, "#FFFFFF", 500)
    return b


def shapes():
    P = [
        ("Major (C)", [(2, 3, "R", "R"), (1, 2, "3", "3"), (1, 5, "5", "5")]),
        ("minor (Cm)", [(2, 3, "R", "R"), (1, 1, "♭3", "3"), (1, 5, "5", "5")]),
        ("dim (Cdim)", [(2, 3, "R", "R"), (1, 1, "♭3", "3"), (1, 4, "♭5", "5")]),
        ("aug (Caug)", [(2, 3, "R", "R"), (1, 2, "3", "3"), (1, 6, "#5", "5")]),
        ("sus4 (Csus4)", [(2, 3, "R", "R"), (1, 3, "4", "4"), (1, 5, "5", "5")]),
        ("sus2 (Csus2)", [(2, 3, "R", "R"), (2, 5, "2", "2"), (1, 5, "5", "5")]),
    ]
    b = ""
    for k, (t, m) in enumerate(P):
        ox, oy = 30 + (k % 2) * 370, 30 + (k // 2) * 150
        b += fb_panel(ox, oy, t, m)
    yl = 30 + 3 * 150
    b += legend(30, yl, LEG + [(CO, "4도·2도 (4th·2nd)")])
    save("ch5_shapes_bass", svg_doc(800, yl + 26, b))


def grid(name, panels, cols, n, kw, colw):
    b = ""
    for k, (t, f, tones) in enumerate(panels):
        b += kb_panel(40 + (k % cols) * colw, 30 + (k // cols) * 230, t, f, tones, n, kw)
    rows = (len(panels) + cols - 1) // cols
    yl = 30 + rows * 230 + 4
    b += legend(40, yl, LEG)
    save(name, svg_doc(max(80 + cols * colw - (colw - n * kw), 640), yl + 26, b))


def subsections():
    grid("ch5_major_ex", [
        ("C", "C · E · G", [(0, "C", "R"), (4, "E", "3"), (7, "G", "5")]),
        ("G", "G · B · D", [(7, "G", "R"), (11, "B", "3"), (14, "D", "5")]),
        ("D", "D · F# · A", [(2, "D", "R"), (6, "F#", "3"), (9, "A", "5")]),
        ("F", "F · A · C", [(5, "F", "R"), (9, "A", "3"), (12, "C", "5")]),
    ], 2, 10, 34, 380)
    grid("ch5_c_vs_cm", [
        ("C (Major)", "1 · 3 · 5", [(0, "C", "R"), (4, "E", "3"), (7, "G", "5")]),
        ("Cm (minor)", "1 · ♭3 · 5", [(0, "C", "R"), (3, "E♭", "3"), (7, "G", "5")]),
    ], 2, 8, 40, 380)
    grid("ch5_minor_ex", [
        ("Am", "A · C · E", [(9, "A", "R"), (12, "C", "3"), (16, "E", "5")]),
        ("Em", "E · G · B", [(4, "E", "R"), (7, "G", "3"), (11, "B", "5")]),
        ("Dm", "D · F · A", [(2, "D", "R"), (5, "F", "3"), (9, "A", "5")]),
    ], 3, 10, 26, 290)
    grid("ch5_dim_aug", [
        ("Cdim", "1 · ♭3 · ♭5", [(0, "C", "R"), (3, "E♭", "3"), (6, "G♭", "5")]),
        ("Caug", "1 · 3 · #5", [(0, "C", "R"), (4, "E", "3"), (8, "G#", "5")]),
    ], 2, 8, 40, 380)


if __name__ == "__main__":
    triads(); sus(); shapes(); subsections(); print("done")
