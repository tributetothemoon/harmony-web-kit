"""2-2 조표 그림: 높은음자리표 F 자리의 # 한 개 = 모든 F가 F#"""
from gen import svg_doc, text, save, INK, MUTED, LINE

S = 13            # 줄 간격
CORAL = "#D85A30"
MUSIC = "Noto Music"
# 높은음자리표 기준 음 위치(맨 윗줄 F5 = 0, 아래로 반 칸씩 +1)
POS = {"F5": 0, "E5": 1, "D5": 2, "C5": 3, "B4": 4, "A4": 5, "G4": 6, "F4": 7, "E4": 8}


def glyph(x, y, ch, size, fill=INK):
    return (f'<text x="{x}" y="{y}" font-family="{MUSIC}" font-size="{size}" fill="{fill}" '
            f'text-anchor="middle">{ch}</text>')


def staff(ox, oy, w):
    out = "".join(f'<line x1="{ox}" y1="{oy + i * S}" x2="{ox + w}" y2="{oy + i * S}" '
                  f'stroke="{INK}" stroke-width="1.2"/>' for i in range(5))
    out += glyph(ox + 18, oy + 3.4 * S, "\U0001D11E", 4.3 * S)          # G clef, 기준선 = G4 줄
    return out


def note(x, oy, name, fill=INK, sharp=False):
    y = oy + POS[name] * S / 2
    out = (f'<ellipse cx="{x}" cy="{y}" rx="{S * 0.62}" ry="{S * 0.43}" fill="{fill}" '
           f'transform="rotate(-20 {x} {y})"/>')
    up = POS[name] >= 4
    sx = x + S * 0.56 if up else x - S * 0.56
    out += (f'<line x1="{sx}" y1="{y}" x2="{sx}" y2="{y - 3.4 * S if up else y + 3.4 * S}" '
            f'stroke="{fill}" stroke-width="1.6"/>')
    if sharp:
        out += glyph(x - S * 1.7, y + S * 0.6, "♯", S * 3.4, fill)
    return out, y


def panel(ox, oy, title, sub, key_sig):
    w = 330
    out = text(ox + w / 2, oy - 62, title, 18, INK, 600)
    out += text(ox + w / 2, oy - 36, sub, 14, MUTED)
    out += staff(ox, oy, w)
    x = ox + 62
    if key_sig:  # 조표: F5 줄 위의 #
        out += glyph(x, oy + S * 0.6, "♯", S * 3.4, CORAL)
        out += text(x, oy + 6 * S + 26, "조표", 13, CORAL, 600)
        x += 40
    notes = ["F4", "A4", "D5", "F5"]
    step = (ox + w - 30 - x) / len(notes)
    for i, n in enumerate(notes):
        nx = x + step * (i + 0.5)
        is_f = n.startswith("F")
        svg, _ = note(nx, oy, n, CORAL if is_f else INK, sharp=(is_f and not key_sig))
        out += svg
        label = "F#" if is_f else n[0]
        out += text(nx, oy + 6 * S + 26, label, 15, CORAL if is_f else MUTED, 600 if is_f else 400)
    return out


W, H = 780, 260
oy = 100
body = panel(40, oy, "조표로 쓰기", "맨 앞 F 자리에 # 하나", True)
body += panel(410, oy, "조표 없이 쓰기", "F가 나올 때마다 #", False)
body += f'<line x1="390" y1="40" x2="390" y2="{H - 50}" stroke="{LINE}" stroke-width="1"/>'
body += text(W / 2, H - 22, "두 악보는 같은 소리입니다. 옥타브가 달라도 F는 전부 F#이에요.", 14, INK)
save("ch2_keysig_f_sharp", svg_doc(W, H, body))
