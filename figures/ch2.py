"""2장 그림: 메이저 스케일 건반(C/G/F) + 베이스 이동 패턴."""
from gen import svg_doc, text, save, INK, MUTED, LINE

TONIC = "#D85A30"
TONE = "#5F5E5A"
HALF = "#D85A30"
ACCENT = "#D85A30"
WHOLE = "#888780"
KW, KH, BW, BH, X0, Y0 = 50, 190, 30, 118, 40, 24
WHITE_SEMI = [0, 2, 4, 5, 7, 9, 11]
STEPS = [2, 2, 1, 2, 2, 2, 1]


def key_x(s):
    o, r = divmod(s, 12)
    if r in WHITE_SEMI:
        return X0 + (o * 7 + WHITE_SEMI.index(r)) * KW + KW / 2, False
    wi = WHITE_SEMI.index(r - 1)
    return X0 + (o * 7 + wi + 1) * KW, True


def keyboard_scale(name, start, spelled, n_white, steps=None, degs=None, crop=0):
    steps = steps or STEPS
    degs = degs or [str(i) for i in range(1, 8)]
    body = ""
    for i in range(crop, n_white):
        x = X0 + i * KW
        body += (f'<rect x="{x}" y="{Y0}" width="{KW}" height="{KH}" rx="4" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
    for i in range(crop, n_white - 1):
        if i % 7 in (0, 1, 3, 4, 5):
            x = X0 + (i + 1) * KW - BW / 2
            body += f'<rect x="{x}" y="{Y0}" width="{BW}" height="{BH}" rx="3" fill="{INK}"/>'
    semis = [start]
    for st in steps:
        semis.append(semis[-1] + st)
    labels = spelled + [spelled[0]]
    xs = []
    for k, (s, lab) in enumerate(zip(semis, labels)):
        x, black = key_x(s)
        xs.append(x)
        y = Y0 + BH - 22 if black else Y0 + KH - 28
        c = TONIC if k in (0, 7) else TONE
        body += f'<circle cx="{x}" cy="{y}" r="15" fill="{c}" stroke="#FFFFFF" stroke-width="2"/>'
        body += text(x, y, lab, 13 if len(lab) > 1 else 15, "#FFFFFF", 500)
        dg = degs[k % 7]
        body += text(x, Y0 + KH + 22, dg, 15, ACCENT if "♭" in dg else INK, 500)
    yb = Y0 + KH + 50
    for k in range(7):
        half = steps[k] == 1
        c = HALF if half else WHOLE
        x1, x2 = xs[k] + 3, xs[k + 1] - 3
        body += (f'<path d="M{x1} {yb - 7} V{yb} H{x2} V{yb - 7}" fill="none" '
                 f'stroke="{c}" stroke-width="{2.5 if half else 1.5}"/>')
        body += text((x1 + x2) / 2, yb + 17, "반" if half else "온", 14, c, 500 if half else 400)
    kb_w = X0 * 2 + (n_white - crop) * KW
    w = max(kb_w, 680)
    body = f'<g transform="translate({(w - kb_w) / 2 - crop * KW},0)">{body}</g>'
    yl = yb + 52
    body += f'<circle cx="{X0 + 8}" cy="{yl}" r="8" fill="{TONIC}"/>'
    body += text(X0 + 22, yl, "으뜸음 (Tonic)", 14, INK, 400, "start")
    body += f'<circle cx="{X0 + 168}" cy="{yl}" r="8" fill="{TONE}"/>'
    body += text(X0 + 182, yl, "스케일 음 (Scale tone)", 14, INK, 400, "start")
    body += text(X0 + 380, yl, "숫자 = 도수 (Degree)", 14, MUTED, 400, "start")
    save(name, svg_doc(w, yl + 26, body))


def bass_pattern(name, r=3, notes=("C", "D", "E", "F", "G", "A", "B"), frets=6):
    """베이스 A줄 r프렛 루트 메이저 패턴. 동그라미 안 = 도수, 옆 작은 글자 = 음이름."""
    strings = ["G", "D", "A", "E"]
    fw, sg, x_nut, y0 = 96 if frets <= 6 else 80, 58, 90, 50
    w = x_nut + frets * fw + 40
    h = y0 + sg * 3
    body = f'<rect x="{x_nut - 5}" y="{y0}" width="8" height="{h - y0}" fill="{INK}"/>'
    for f in range(1, frets + 1):
        x = x_nut + f * fw
        body += f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{h}" stroke="{LINE}" stroke-width="2"/>'
        body += text(x - fw / 2, h + 30, f, 14, MUTED)
    for i, s in enumerate(strings):
        y = y0 + i * sg
        body += f'<line x1="{x_nut}" y1="{y}" x2="{w - 30}" y2="{y}" stroke="{MUTED}" stroke-width="{1.5 + i * 1.4}"/>'
        body += text(30, y, s, 15, MUTED)
    n = notes
    marks = {  # (string_idx, fret): (degree, note)
        (2, r): (1, n[0]), (2, r + 2): (2, n[1]),
        (1, r - 1): (3, n[2]), (1, r): (4, n[3]), (1, r + 2): (5, n[4]),
        (0, r - 1): (6, n[5]), (0, r + 1): (7, n[6]), (0, r + 2): (1, n[0]),
    }
    for (si, f), (deg, nt) in marks.items():
        x, y = x_nut + (f - 0.5) * fw, y0 + si * sg
        c = TONIC if deg == 1 else TONE
        body += f'<circle cx="{x}" cy="{y}" r="17" fill="{c}"/>'
        body += text(x, y, deg, 16, "#FFFFFF", 500)
        body += text(x + 24, y - 18, nt, 13, c, 500, "start")
    yl = h + 70
    body += f'<circle cx="48" cy="{yl}" r="8" fill="{TONIC}"/>'
    body += text(62, yl, "1 = 으뜸음 (Tonic)", 14, INK, 400, "start")
    body += f'<circle cx="228" cy="{yl}" r="8" fill="{TONE}"/>'
    body += text(242, yl, "숫자 = 도수, 옆 글자 = 음이름", 14, INK, 400, "start")
    save(name, svg_doc(w, yl + 26, body))


if __name__ == "__main__":
    keyboard_scale("ch2_c_major", 0, ["C", "D", "E", "F", "G", "A", "B"], 8)
    keyboard_scale("ch2_g_major", 7, ["G", "A", "B", "C", "D", "E", "F#"], 12)
    keyboard_scale("ch2_f_major", 5, ["F", "G", "A", "B♭", "C", "D", "E"], 11)
    bass_pattern("ch2_bass_c_major")
    bass_pattern("ch2_bass_d_major", 5, ("D", "E", "F#", "G", "A", "B", "C#"), 8)
    print("done")
