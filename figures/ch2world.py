"""2-5 막간 지식: 나라별 스케일 비교 (C 기준 12반음 띠)"""
from gen import svg_doc, text, save, INK, MUTED, LINE

CORAL, GRAY, AMBER = "#D85A30", "#5F5E5A", "#BA7517"
NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"]
ROWS = [
    ("C 메이저 (비교용)", [0, 2, 4, 5, 7, 9, 11], []),
    ("스패니시 (프리지안 도미넌트)", [0, 1, 4, 5, 7, 8, 10], [1]),
    ("국악 계면조 ≈ 마이너 펜타토닉", [0, 3, 5, 7, 10], []),
    ("일본 미야코부시", [0, 1, 5, 7, 8], [1, 8]),
    ("블루스", [0, 3, 5, 6, 7, 10], [6]),
]
lx, x0, cw, y0, rh = 30, 290, 52, 50, 62
W = x0 + 12 * cw + 30
b = ""
for i, n in enumerate(NAMES):
    b += text(x0 + (i + .5) * cw, y0 - 22, n, 14, MUTED)
for r, (name, notes, special) in enumerate(ROWS):
    y = y0 + r * rh + rh / 2
    b += text(lx, y, name, 15, INK, 600 if r else 400, "start")
    b += (f'<rect x="{x0}" y="{y - 22}" width="{12 * cw}" height="44" rx="8" fill="#F6F5F1" '
          f'stroke="{LINE}" stroke-width="1"/>')
    for i in range(1, 12):
        b += f'<line x1="{x0 + i * cw}" y1="{y - 22}" x2="{x0 + i * cw}" y2="{y + 22}" stroke="#E4E2DB"/>'
    for n in notes:
        c = CORAL if n == 0 else AMBER if n in special else GRAY
        cx = x0 + (n + .5) * cw
        b += f'<circle cx="{cx}" cy="{y}" r="17" fill="{c}"/>' + text(cx, y, NAMES[n], 13, "#FFFFFF", 500)
ly = y0 + len(ROWS) * rh + 30
items = [(CORAL, "루트 (Root)"), (GRAY, "스케일 음"), (AMBER, "그 스케일의 색깔을 만드는 음")]
cx = lx
for c, lab in items:
    b += f'<circle cx="{cx + 9}" cy="{ly}" r="9" fill="{c}"/>' + text(cx + 26, ly, lab, 15, INK, 400, "start")
    cx += 60 + len(lab) * 13
save("ch2_world_scales", svg_doc(W, ly + 30, b))
