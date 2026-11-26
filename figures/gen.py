"""화성학 자료용 그림 생성기: 건반 / 기타 / 베이스 (SVG -> PNG)."""
import subprocess
from pathlib import Path

OUT = Path(__file__).parent / "out"
OUT.mkdir(exist_ok=True)

FONT = "Noto Sans CJK KR, sans-serif"
INK = "#2C2C2A"
MUTED = "#888780"
LINE = "#B4B2A9"
DEGREE = {  # 도수별 색 (전 그림 공통)
    "R": ("#D85A30", "루트 (Root)"),
    "3": ("#1D9E75", "장3도 (Major 3rd)"),
    "5": ("#534AB7", "완전5도 (Perfect 5th)"),
}


def svg_doc(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
            f'viewBox="0 0 {w} {h}" font-family="{FONT}">'
            f'<rect width="{w}" height="{h}" fill="#FFFFFF"/>{body}</svg>')


def text(x, y, s, size=16, fill=INK, weight=400, anchor="middle"):
    y = y + size * 0.36  # rsvg는 dominant-baseline을 부정확하게 처리 -> 수동 보정
    return (f'<text x="{x}" y="{y:.1f}" font-size="{size}" fill="{fill}" font-weight="{weight}" '
            f'text-anchor="{anchor}">{s}</text>')


def dot(x, y, note, deg, r=17):
    c = DEGREE[deg][0]
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
            + text(x, y, note, 15, "#FFFFFF", 500))


def text_width(s, size=15):
    return sum(size if ord(ch) > 0x2E80 else size * 0.55 for ch in s)


def legend(x, y, degs, max_w):
    """범례. 폭을 넘으면 다음 줄로 줄바꿈. (svg, 사용한 높이) 반환"""
    out, cx, cy = "", x, y
    for d in degs:
        c, name = DEGREE[d]
        label = f"{d} = {name}"
        item_w = 16 + text_width(label) + 36
        if cx > x and cx + item_w > max_w:
            cx, cy = x, cy + 30
        out += f'<circle cx="{cx}" cy="{cy}" r="9" fill="{c}"/>'
        out += text(cx + 16, cy, label, 15, INK, 400, "start")
        cx += item_w
    return out, cy - y


def save(name, svg):
    p = OUT / f"{name}.svg"
    p.write_text(svg, encoding="utf-8")
    subprocess.run(["rsvg-convert", "-z", "2", "-o", str(OUT / f"{name}.png"), str(p)], check=True)


# ---------- 건반 ----------
WHITE = ["C", "D", "E", "F", "G", "A", "B"]
BLACK_AFTER = {"C", "D", "F", "G", "A"}


def keyboard(name, tones, octaves=1):
    """tones: {(white_index): (label, degree)}  white_index 0 = 첫 C"""
    kw, kh, bw, bh, x0, y0 = 56, 190, 34, 118, 40, 30
    n = 7 * octaves + 1
    body = ""
    for i in range(n):
        x = x0 + i * kw
        hl = tones.get(i)
        body += (f'<rect x="{x}" y="{y0}" width="{kw}" height="{kh}" rx="5" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
        if hl:
            body += dot(x + kw / 2, y0 + kh - 32, hl[0], hl[1], 19)
        else:
            body += text(x + kw / 2, y0 + kh - 32, WHITE[i % 7], 15, MUTED)
    for i in range(n - 1):
        if WHITE[i % 7] in BLACK_AFTER:
            x = x0 + (i + 1) * kw - bw / 2
            body += f'<rect x="{x}" y="{y0}" width="{bw}" height="{bh}" rx="3" fill="{INK}"/>'
    w = x0 * 2 + n * kw
    lg, lh = legend(x0, y0 + kh + 40, ["R", "3", "5"], w - 20)
    save(name, svg_doc(w, y0 + kh + 70 + lh, body + lg))


# ---------- 지판 (기타/베이스 공용) ----------
def fretboard(name, strings, frets, marks, muted=()):
    """strings: 위->아래 (높은 줄이 위, 타브와 같은 방향)
    marks: {(string_idx, fret): (label, degree)}  fret 0 = 개방현"""
    fw, sg, x_nut, y0 = 92, 40, 90, 40
    w = x_nut + frets * fw + 40
    h = y0 + sg * (len(strings) - 1)
    body = ""
    body += f'<rect x="{x_nut - 5}" y="{y0}" width="8" height="{h - y0}" fill="{INK}"/>'
    for f in range(1, frets + 1):
        x = x_nut + f * fw
        body += f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{h}" stroke="{LINE}" stroke-width="2"/>'
        body += text(x - fw / 2, h + 30, f, 14, MUTED)
    for i, s in enumerate(strings):
        y = y0 + i * sg
        sw = 1 + i * (1.6 if len(strings) == 4 else 0.5)
        body += f'<line x1="{x_nut}" y1="{y}" x2="{w - 30}" y2="{y}" stroke="{MUTED}" stroke-width="{sw}"/>'
        body += text(28, y, s, 15, MUTED)
        if i in muted:
            body += text(x_nut - 32, y, "×", 22, MUTED)
    for (si, f), (lab, deg) in marks.items():
        y = y0 + si * sg
        x = x_nut - 32 if f == 0 else x_nut + (f - 0.5) * fw
        body += dot(x, y, lab, deg)
    lg, lh = legend(40, h + 72, ["R", "3", "5"], w - 20)
    save(name, svg_doc(w, h + 100 + lh, body + lg))


if __name__ == "__main__":
    # C 메이저: C E G
    keyboard("sample_piano_C", {0: ("C", "R"), 2: ("E", "3"), 4: ("G", "5")})

    # 기타 오픈 C (x32010). 줄 순서: 1번줄(e) 위
    fretboard("sample_guitar_C", ["e", "B", "G", "D", "A", "E"], 5, {
        (4, 3): ("C", "R"), (3, 2): ("E", "3"), (2, 0): ("G", "5"),
        (1, 1): ("C", "R"), (0, 0): ("E", "3"),
    }, muted=(5,))

    # 베이스: A줄 3프렛 루트 기준 R-3-5 패턴
    fretboard("sample_bass_C", ["G", "D", "A", "E"], 5, {
        (2, 3): ("C", "R"), (1, 2): ("E", "3"), (1, 5): ("G", "5"),
    })
    print("done")
