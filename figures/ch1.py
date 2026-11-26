"""1장 그림: 음이름 건반 / 반음·온음 건반 / 한 줄 지판 / 12음 건반."""
from gen import svg_doc, text, save, INK, MUTED, LINE, WHITE, BLACK_AFTER

HALF = "#D85A30"   # 반음 강조
WHOLE = "#888780"  # 온음
SOLFEGE = ["도", "레", "미", "파", "솔", "라", "시"]
KW, KH, BW, BH, X0, Y0 = 64, 200, 38, 124, 40, 30


def white_keys(n, label_fn):
    body = ""
    for i in range(n):
        x = X0 + i * KW
        body += (f'<rect x="{x}" y="{Y0}" width="{KW}" height="{KH}" rx="5" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
        body += label_fn(i, x)
    return body


def black_keys(n, label_fn=None):
    body = ""
    for i in range(n - 1):
        if WHITE[i % 7] in BLACK_AFTER:
            x = X0 + (i + 1) * KW - BW / 2
            body += f'<rect x="{x}" y="{Y0}" width="{BW}" height="{BH}" rx="3" fill="{INK}"/>'
            if label_fn:
                body += label_fn(i, x + BW / 2)
    return body


def fig_names():
    n = 8
    def lab(i, x):
        return (text(x + KW / 2, Y0 + KH - 48, WHITE[i % 7], 22, INK, 500)
                + text(x + KW / 2, Y0 + KH - 20, SOLFEGE[i % 7], 14, MUTED))
    body = white_keys(n, lab) + black_keys(n)
    w = X0 * 2 + n * KW
    save("ch1_note_names", svg_doc(w, Y0 + KH + 30, body))


def fig_steps():
    n = 8
    body = white_keys(n, lambda i, x: text(x + KW / 2, Y0 + KH - 30, WHITE[i % 7], 20, INK, 500))
    body += black_keys(n)
    yb = Y0 + KH + 26
    for i in range(n - 1):
        half = WHITE[i % 7] in ("E", "B")
        c = HALF if half else WHOLE
        x1, x2 = X0 + i * KW + KW / 2 + 4, X0 + (i + 1) * KW + KW / 2 - 4
        body += (f'<path d="M{x1} {yb - 8} V{yb} H{x2} V{yb - 8}" fill="none" '
                 f'stroke="{c}" stroke-width="{2.5 if half else 1.5}"/>')
        body += text((x1 + x2) / 2, yb + 18, "반음" if half else "온음", 15, c, 500 if half else 400)
    yl = yb + 58
    body += text(X0, yl, "온음 (Whole step) = 반음 2개", 15, WHOLE, 400, "start")
    body += text(X0 + 290, yl, "반음 (Half step) = 바로 옆 건반", 15, HALF, 500, "start")
    w = X0 * 2 + n * KW
    save("ch1_half_whole", svg_doc(w, yl + 30, body))


CHROM = ["C", "C#/D♭", "D", "D#/E♭", "E", "F", "F#/G♭", "G", "G#/A♭", "A", "A#/B♭", "B"]


def fig_string():
    """A줄 개방~12프렛. 기타 5번줄 = 베이스 3번줄."""
    fw, x_nut, y = 66, 130, 70
    frets = 12
    w = x_nut + frets * fw + 30
    body = f'<rect x="{x_nut - 5}" y="{y - 26}" width="8" height="52" fill="{INK}"/>'
    body += f'<line x1="{x_nut}" y1="{y}" x2="{w - 20}" y2="{y}" stroke="{MUTED}" stroke-width="3"/>'
    for f in range(1, frets + 1):
        x = x_nut + f * fw
        body += f'<line x1="{x}" y1="{y - 26}" x2="{x}" y2="{y + 26}" stroke="{LINE}" stroke-width="2"/>'
        body += text(x - fw / 2, y + 48, f, 13, MUTED)
    body += text(32, y, "A줄", 15, MUTED)
    names = [CHROM[(9 + f) % 12] for f in range(frets + 1)]  # A = index 9
    xs = [x_nut - 34] + [x_nut + (f - 0.5) * fw for f in range(1, frets + 1)]
    for f, (nm, x) in enumerate(zip(names, xs)):
        natural = "/" not in nm
        if natural:
            body += f'<circle cx="{x}" cy="{y}" r="19" fill="#FFFFFF" stroke="{INK}" stroke-width="1.5"/>'
            body += text(x, y, nm, 16, INK, 500)
        else:
            body += f'<circle cx="{x}" cy="{y}" r="19" fill="#F1EFE8"/>'
            a, b = nm.split("/")
            body += text(x, y - 7, a, 11, MUTED) + text(x, y + 7, b, 11, MUTED)
    # 반음 구간: B(2)->C(3), E(7)->F(8)
    for f1 in (2, 7):
        x1, x2 = xs[f1] + 4, xs[f1 + 1] - 4
        yb = y - 40
        body += (f'<path d="M{x1} {yb + 8} V{yb} H{x2} V{yb + 8}" fill="none" '
                 f'stroke="{HALF}" stroke-width="2.5"/>')
        body += text((x1 + x2) / 2, yb - 14, "반음", 14, HALF, 500)
    yl = y + 86
    body += f'<circle cx="46" cy="{yl}" r="9" fill="#FFFFFF" stroke="{INK}" stroke-width="1.5"/>'
    body += text(62, yl, "흰 건반 음 (Natural)", 14, INK, 400, "start")
    body += f'<circle cx="256" cy="{yl}" r="9" fill="#F1EFE8"/>'
    body += text(272, yl, "검은 건반 음 (Sharp / Flat)", 14, INK, 400, "start")
    save("ch1_string_A", svg_doc(w, yl + 28, body))


def fig_chromatic():
    n = 8
    body = white_keys(n, lambda i, x: text(x + KW / 2, Y0 + KH - 30, WHITE[i % 7], 20, INK, 500))
    def blab(i, cx):
        nxt = WHITE[(i + 1) % 7]
        return (text(cx, Y0 + BH - 38, WHITE[i % 7] + "#", 12, "#FFFFFF", 500)
                + text(cx, Y0 + BH - 20, nxt + "♭", 12, "#D3D1C7"))
    body += black_keys(n, blab)
    w = X0 * 2 + n * KW
    save("ch1_chromatic", svg_doc(w, Y0 + KH + 30, body))


if __name__ == "__main__":
    fig_names(); fig_steps(); fig_string(); fig_chromatic()
    print("done")
