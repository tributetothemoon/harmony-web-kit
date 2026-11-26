"""3장 그림: C 기준 음정 자(건반) + 베이스 음정 모양."""
from gen import svg_doc, text, save, INK, MUTED, LINE

ACC = "#D85A30"
TEAL, PURP = "#1D9E75", "#534AB7"
KW, KH, BW, BH, X0, Y0 = 64, 200, 38, 124, 40, 24
WHITE_SEMI = [0, 2, 4, 5, 7, 9, 11]
NAMES = {0: "P1", 1: "m2", 2: "M2", 3: "m3", 4: "M3", 5: "P4", 6: "A4/d5",
         7: "P5", 8: "A5/m6", 9: "M6", 10: "m7", 11: "M7", 12: "P8"}
STAR = {2, 3, 4, 5, 6, 7, 8}


def ruler():
    n = 8
    body = ""
    for i in range(n):
        x = X0 + i * KW
        body += (f'<rect x="{x}" y="{Y0}" width="{KW}" height="{KH}" rx="5" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
        s = WHITE_SEMI[i % 7] + 12 * (i // 7)
        body += text(x + KW / 2, Y0 + KH - 26, s, 18, INK, 500)
    for i in range(n - 1):
        if i % 7 in (0, 1, 3, 4, 5):
            cx = X0 + (i + 1) * KW
            body += f'<rect x="{cx - BW / 2}" y="{Y0}" width="{BW}" height="{BH}" rx="3" fill="{INK}"/>'
            s = WHITE_SEMI[i % 7] + 1
            body += text(cx, Y0 + BH - 20, s, 15, "#FFFFFF", 500)
    body += text(X0 + KW / 2, Y0 + KH - 56, "C", 14, MUTED)
    body += text(X0 + 7.5 * KW, Y0 + KH - 56, "C", 14, MUTED)
    r1, r2 = Y0 + KH + 30, Y0 + KH + 68
    for s, nm in NAMES.items():
        o, r = divmod(s, 12)
        if r in WHITE_SEMI:
            x, y = X0 + (o * 7 + WHITE_SEMI.index(r)) * KW + KW / 2, r1
        else:
            x, y = X0 + (WHITE_SEMI.index(r - 1) + 1) * KW, r2
        c = PURP if s in (0, 5, 7, 12) else TEAL if s in (2, 4, 9, 11) else ACC
        for k, part in enumerate(nm.split("/")):
            yy = y + k * 34
            body += f'<rect x="{x - 22}" y="{yy - 13}" width="44" height="26" rx="6" fill="{c}"/>'
            body += text(x, yy, part, 14, "#FFFFFF", 500)
    yl = r2 + 80
    body += text(X0, yl, "건반 안 숫자 = C로부터의 반음 수", 14, INK, 400, "start")
    yl2 = yl + 30
    cx = X0
    for c, lab in [(PURP, "완전 (P)"), (TEAL, "장 (M)"), (ACC, "단(m)·증(A)·감(d)")]:
        body += f'<rect x="{cx}" y="{yl2 - 8}" width="16" height="16" rx="4" fill="{c}"/>'
        body += text(cx + 24, yl2, lab, 14, INK, 400, "start")
        cx += 50 + len(lab) * 9
    yl = yl2
    w = X0 * 2 + n * KW
    save("ch3_interval_ruler", svg_doc(w, yl + 26, body))


C3, C5, CG = "#1D9E75", "#534AB7", "#5F5E5A"


def bass_shapes():
    strings = ["G", "D", "A", "E"]
    fw, sg, x_nut, y0, frets = 92, 62, 90, 54, 6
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
    marks = {
        (2, 3): ("R", "C", ACC),
        (1, 1): ("m3", "E♭", C3), (1, 2): ("M3", "E", C3), (1, 3): ("P4", "F", CG),
        (1, 4): ("d5", "G♭", C5), (1, 5): ("P5", "G", C5), (1, 6): ("A5", "G#", C5),
        (0, 5): ("P8", "C", CG),
    }
    for (si, f), (iv, nt, c) in marks.items():
        x, y = x_nut + (f - 0.5) * fw, y0 + si * sg
        body += f'<circle cx="{x}" cy="{y}" r="19" fill="{c}"/>'
        body += text(x, y, iv, 14, "#FFFFFF", 500)
        body += text(x + 24, y - 20, nt, 13, c, 500, "start")
    yl = h + 70
    items = [(ACC, "R = 루트 (Root)"), (C3, "3도 (3rd)"), (C5, "5도 (5th)"), (CG, "4도·8도 (4th·Octave)")]
    cx = 40
    for c, lab in items:
        body += f'<circle cx="{cx + 8}" cy="{yl}" r="8" fill="{c}"/>'
        body += text(cx + 22, yl, lab, 14, INK, 400, "start")
        cx += 40 + len(lab) * 11
    save("ch3_bass_intervals", svg_doc(w, yl + 26, body))


if __name__ == "__main__":
    ruler(); bass_shapes(); print("done")


TEAL, PURP = "#1D9E75", "#534AB7"


def quality_base():
    """1단계: C 메이저 스케일 음까지의 기본 성질."""
    kw, kh, bw, bh, x0, y0 = 64, 170, 38, 105, 40, 64
    body = ""
    base = [("P1", PURP), ("M2", TEAL), ("M3", TEAL), ("P4", PURP),
            ("P5", PURP), ("M6", TEAL), ("M7", TEAL), ("P8", PURP)]
    notes = ["C", "D", "E", "F", "G", "A", "B", "C"]
    for i in range(8):
        x = x0 + i * kw
        body += (f'<rect x="{x}" y="{y0}" width="{kw}" height="{kh}" rx="5" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
        body += text(x + kw / 2, y0 + kh - 24, notes[i], 17, INK, 500)
        lab, c = base[i]
        body += f'<rect x="{x + 8}" y="{y0 - 42}" width="{kw - 16}" height="28" rx="6" fill="{c}"/>'
        body += text(x + kw / 2, y0 - 28, lab, 15, "#FFFFFF", 500)
    for i in range(7):
        if i in (0, 1, 3, 4, 5):
            cx = x0 + (i + 1) * kw
            body += f'<rect x="{cx - bw / 2}" y="{y0}" width="{bw}" height="{bh}" rx="3" fill="{INK}"/>'
    yl = y0 + kh + 34
    body += f'<rect x="{x0}" y="{yl - 8}" width="16" height="16" rx="4" fill="{PURP}"/>'
    body += text(x0 + 24, yl, "완전 (Perfect): 1·4·5·8도", 14, INK, 400, "start")
    body += f'<rect x="{x0 + 260}" y="{yl - 8}" width="16" height="16" rx="4" fill="{TEAL}"/>'
    body += text(x0 + 284, yl, "장 (Major): 2·3·6·7도", 14, INK, 400, "start")
    w = x0 * 2 + 8 * kw
    save("ch3_quality_base", svg_doc(w, yl + 26, body))


def quality_ladder():
    """2단계: 반음 좁히고 넓히면 바뀌는 이름 (3도, 5도)."""
    bw_, bh_, gap, x0 = 168, 66, 92, 90
    rows = [
        ("3도", [("단3도 (minor 3rd)", "C→E♭ · 반음 3", False), ("장3도 (Major 3rd)", "C→E · 반음 4", TEAL)]),
        ("5도", [("감5도 (dim. 5th)", "C→G♭ · 반음 6", False), ("완전5도 (Perfect 5th)", "C→G · 반음 7", PURP),
                 ("증5도 (Aug. 5th)", "C→G# · 반음 8", False)]),
    ]
    body, y = "", 30
    for label, boxes in rows:
        body += text(40, y + bh_ / 2, label, 17, INK, 500)
        xs = [x0 + k * (bw_ + gap) for k in range(len(boxes))]
        if len(boxes) == 2:  # 3도 행: 장3도를 5도 행의 완전5도 칸에 맞춤
            xs = [x0, x0 + bw_ + gap]
        base_k = next(k for k, b in enumerate(boxes) if b[2])
        for k, (t1, t2, c) in enumerate(boxes):
            x = xs[k]
            if c:
                body += f'<rect x="{x}" y="{y}" width="{bw_}" height="{bh_}" rx="8" fill="{c}"/>'
                body += text(x + bw_ / 2, y + 23, t1, 15, "#FFFFFF", 500)
                body += text(x + bw_ / 2, y + 46, t2, 13, "#FFFFFF")
            else:
                body += (f'<rect x="{x}" y="{y}" width="{bw_}" height="{bh_}" rx="8" fill="#FFFFFF" '
                         f'stroke="{ACC}" stroke-width="2"/>')
                body += text(x + bw_ / 2, y + 23, t1, 15, ACC, 500)
                body += text(x + bw_ / 2, y + 46, t2, 13, MUTED)
        for k in range(len(boxes)):
            if k == base_k:
                continue
            bx = xs[base_k] + (0 if k < base_k else bw_)
            tx = xs[k] + (bw_ if k < base_k else 0)
            ym = y + bh_ / 2
            d = -1 if k < base_k else 1
            body += f'<line x1="{bx}" y1="{ym}" x2="{tx - d * 4}" y2="{ym}" stroke="{ACC}" stroke-width="2.5"/>'
            body += (f'<path d="M{tx - d * 12} {ym - 7} L{tx - d * 2} {ym} L{tx - d * 12} {ym + 7}" '
                     f'fill="none" stroke="{ACC}" stroke-width="2.5" stroke-linejoin="round"/>')
            body += text((bx + tx) / 2, ym - 16, "반음 좁게" if d < 0 else "반음 넓게", 13, ACC, 500)
        y += bh_ + 44
    w = x0 + 3 * bw_ + 2 * gap + 30
    save("ch3_quality_ladder", svg_doc(w, y - 14, body))



def quality_altered():
    """2단계 예시: 검은 건반 = 기본에서 반음 이동한 음정."""
    kw, kh, bw, bh, x0, y0 = 64, 200, 44, 130, 40, 64
    body = ""
    base = [("P1", PURP), ("M2", TEAL), ("M3", TEAL), ("P4", PURP),
            ("P5", PURP), ("M6", TEAL), ("M7", TEAL), ("P8", PURP)]
    notes = ["C", "D", "E", "F", "G", "A", "B", "C"]
    for i in range(8):
        x = x0 + i * kw
        body += (f'<rect x="{x}" y="{y0}" width="{kw}" height="{kh}" rx="5" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
        body += text(x + kw / 2, y0 + kh - 24, notes[i], 17, INK, 500)
        lab, c = base[i]
        body += f'<rect x="{x + 8}" y="{y0 - 42}" width="{kw - 16}" height="28" rx="6" fill="{c}"/>'
        body += text(x + kw / 2, y0 - 28, lab, 15, "#FFFFFF", 500)
    alt = {0: (["m2"], ["C#", "D♭"]), 1: (["m3"], ["D#", "E♭"]), 3: (["A4", "d5"], ["F#", "G♭"]),
           4: (["A5", "m6"], ["G#", "A♭"]), 5: (["m7"], ["A#", "B♭"])}
    for i, (labs, nms) in alt.items():
        cx = x0 + (i + 1) * kw
        body += f'<rect x="{cx - bw / 2}" y="{y0}" width="{bw}" height="{bh}" rx="3" fill="{INK}"/>'
        body += text(cx, y0 + 18, nms[0], 13, "#FFFFFF", 500)
        body += text(cx, y0 + 36, nms[1], 13, "#D3D1C7")
        y = y0 + bh - 18 - 30 * (len(labs) - 1)
        for lab in labs:
            body += f'<rect x="{cx - 19}" y="{y - 12}" width="38" height="24" rx="6" fill="{ACC}"/>'
            body += text(cx, y, lab, 13, "#FFFFFF", 500)
            y += 30
    yl = y0 + kh + 34
    items = [(PURP, "완전 (P)"), (TEAL, "장 (M)"), (ACC, "반음 이동: 단(m)·증(A)·감(d)")]
    cx = x0
    for c, lab in items:
        body += f'<rect x="{cx}" y="{yl - 8}" width="16" height="16" rx="4" fill="{c}"/>'
        body += text(cx + 24, yl, lab, 14, INK, 400, "start")
        cx += 50 + len(lab) * 9
    w = x0 * 2 + 8 * kw
    save("ch3_quality_altered", svg_doc(w, yl + 26, body))

if __name__ == "__main__":
    quality_base(); quality_ladder(); quality_altered()


IV = {0: ["P1"], 1: ["m2"], 2: ["M2"], 3: ["m3"], 4: ["M3"], 5: ["P4"], 6: ["A4", "d5"],
      7: ["P5"], 8: ["A5", "m6"], 9: ["M6"], 10: ["m7"], 11: ["M7"], 12: ["P8"]}
LETTERS = ["C", "D", "E", "F", "G", "A", "B"]
LSEMI = [0, 2, 4, 5, 7, 9, 11]
BNAME = {"C": ["C#", "D♭"], "D": ["D#", "E♭"], "F": ["F#", "G♭"], "G": ["G#", "A♭"], "A": ["A#", "B♭"]}


def iv_color(d):
    return PURP if d in (0, 5, 7, 12) else TEAL if d in (2, 4, 9, 11) else ACC


def interval_keyboard(name, root):
    kw, kh, bw, bh, x0, y0 = 64, 200, 44, 130, 40, 64
    L = LETTERS.index(root)
    body = ""
    base = LSEMI[L]
    whites = []
    for i in range(8):
        li = (L + i) % 7
        semi = LSEMI[li] + 12 * ((L + i) // 7)
        whites.append((LETTERS[li], semi - base))
    for i, (nm, d) in enumerate(whites):
        x = x0 + i * kw
        body += (f'<rect x="{x}" y="{y0}" width="{kw}" height="{kh}" rx="5" '
                 f'fill="#FFFFFF" stroke="{LINE}" stroke-width="1.5"/>')
        body += text(x + kw / 2, y0 + kh - 24, nm, 17, INK, 500)
        c = iv_color(d)
        body += f'<rect x="{x + 8}" y="{y0 - 42}" width="{kw - 16}" height="28" rx="6" fill="{c}"/>'
        body += text(x + kw / 2, y0 - 28, IV[d][0], 15, "#FFFFFF", 500)
    for i in range(7):
        nm, d = whites[i]
        if nm not in BNAME:
            continue
        d += 1
        cx = x0 + (i + 1) * kw
        body += f'<rect x="{cx - bw / 2}" y="{y0}" width="{bw}" height="{bh}" rx="3" fill="{INK}"/>'
        n1, n2 = BNAME[nm]
        body += text(cx, y0 + 18, n1, 13, "#FFFFFF", 500)
        body += text(cx, y0 + 36, n2, 13, "#D3D1C7")
        labs = IV[d]
        y = y0 + bh - 18 - 30 * (len(labs) - 1)
        for lab in labs:
            body += f'<rect x="{cx - 19}" y="{y - 12}" width="38" height="24" rx="6" fill="{iv_color(d)}"/>'
            body += text(cx, y, lab, 13, "#FFFFFF", 500)
            y += 30
    yl = y0 + kh + 34
    items = [(PURP, "완전 (P)"), (TEAL, "장 (M)"), (ACC, "반음 이동: 단(m)·증(A)·감(d)")]
    cx = x0
    for c, lab in items:
        body += f'<rect x="{cx}" y="{yl - 8}" width="16" height="16" rx="4" fill="{c}"/>'
        body += text(cx + 24, yl, lab, 14, INK, 400, "start")
        cx += 50 + len(lab) * 9
    save(name, svg_doc(x0 * 2 + 8 * kw, yl + 26, body))


if __name__ == "__main__":
    ruler()
    interval_keyboard("ch3_intervals_from_G", "G")
    interval_keyboard("ch3_intervals_from_D", "D")
