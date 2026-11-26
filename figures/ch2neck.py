"""2-4 기타 6줄 지판 전체(0~12프렛) C 메이저 스케일: 루트만 주황, 나머지는 회색 + 음이름"""
from gen import svg_doc, text, save, INK, MUTED, LINE

CORAL, GRAY = "#D85A30", "#5F5E5A"
CHROM = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
SCALE = {"C", "D", "E", "F", "G", "A", "B"}
STRINGS = [("1번 e", "E"), ("2번 B", "B"), ("3번 G", "G"), ("4번 D", "D"), ("5번 A", "A"), ("6번 E", "E")]
FRETS, fw, sg, x_nut, y0 = 12, 66, 40, 120, 40
w = x_nut + FRETS * fw + 30
h = y0 + sg * 5
b = ""
# 포지션 마크
for f in (3, 5, 7, 9):
    b += f'<circle cx="{x_nut + (f - .5) * fw}" cy="{y0 + 2.5 * sg}" r="6" fill="#EDEBE4"/>'
for dy in (1.5, 3.5):
    b += f'<circle cx="{x_nut + 11.5 * fw}" cy="{y0 + dy * sg}" r="6" fill="#EDEBE4"/>'
b += f'<rect x="{x_nut - 5}" y="{y0}" width="8" height="{h - y0}" fill="{INK}"/>'
for f in range(1, FRETS + 1):
    x = x_nut + f * fw
    b += f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{h}" stroke="{LINE}" stroke-width="2"/>'
    b += text(x - fw / 2, h + 30, f, 14, MUTED)
b += text(x_nut - 30, h + 30, "0", 14, MUTED)
for i, (lab, open_note) in enumerate(STRINGS):
    y = y0 + i * sg
    b += f'<line x1="{x_nut}" y1="{y}" x2="{w - 20}" y2="{y}" stroke="{MUTED}" stroke-width="{1 + i * .5}"/>'
    b += text(36, y, lab, 14, MUTED)
for i, (lab, open_note) in enumerate(STRINGS):
    y = y0 + i * sg
    base = CHROM.index(open_note)
    for f in range(FRETS + 1):
        n = CHROM[(base + f) % 12]
        if n not in SCALE:
            continue
        x = x_nut - 30 if f == 0 else x_nut + (f - .5) * fw
        c = CORAL if n == "C" else GRAY
        b += f'<circle cx="{x}" cy="{y}" r="15" fill="{c}"/>' + text(x, y, n, 14, "#FFFFFF", 500)
# 범례
ly = h + 66
b += f'<circle cx="40" cy="{ly}" r="9" fill="{CORAL}"/>' + text(56, ly, "루트 (Root) = C", 15, INK, 400, "start")
b += f'<circle cx="220" cy="{ly}" r="9" fill="{GRAY}"/>' + text(236, ly, "C 메이저 스케일의 나머지 음", 15, INK, 400, "start")
save("ch2_guitar_neck_C", svg_doc(w, ly + 30, b))
