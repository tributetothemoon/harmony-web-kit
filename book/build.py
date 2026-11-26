"""Claude Doc HTML export -> 출판용 HTML (paged.js) -> PDF."""
import re, html
from pathlib import Path

FIG = Path("/home/claude/harmony_figs/out")
BLOB = {
    "420697a9-320b": "ch1_note_names", "f0383cbf-4fd9": "ch1_half_whole",
    "60acafe3-c36c": "ch1_string_A", "b3938bdf-b602": "ch1_chromatic",
    "449b93da-60b0": "ch2_c_major", "d6c3509d-bd4c": "ch2_g_major",
    "e046b29d-c101": "ch2_f_major", "f949ebe7-7a33": "ch2_bass_c_major",
    "e6e0582d-1674": "ch2_bass_d_major", "27f7a065-4655": "ch3_quality_base",
    "c5287a93-2ca4": "ch3_quality_ladder", "5c7b3178-b01f": "ch3_quality_altered",
    "54f27a60-e092": "ch3_intervals_from_G", "cc5a24d1-df8a": "ch3_intervals_from_D",
    "03c6ede2-b83d": "ch3_interval_ruler", "019b86bc-5230": "ch3_bass_intervals",
    "325a78b4-4160": "ch4_c_minor", "30344876-81f0": "ch4_a_minor",
    "179f04c3-ea81": "ch5_triads_kb", "3bdca826-0276": "ch5_sus_kb",
    "e10336d3-d517": "ch5_shapes_bass", "0e33058a-444a": "ch5_major_ex",
    "74e7ae4e-4198": "ch5_c_vs_cm", "71c50602-0df1": "ch5_minor_ex",
    "97ac6fd4-3067": "ch5_dim_aug",
}
MM_PER_PX = 0.235  # 그림 속 글자 크기를 모든 그림에서 같게

body = Path("body.html").read_text(encoding="utf-8")


def inline_svg(m):
    bid, alt = m.group(1), m.group(2)
    svg = (FIG / f"{BLOB[bid]}.svg").read_text(encoding="utf-8")
    w = float(re.search(r'width="([\d.]+)"', svg).group(1))
    svg = svg.replace("Noto Sans CJK KR, sans-serif", "Pretendard, 'Noto Sans CJK KR', sans-serif")
    svg = re.sub(r'<svg ([^>]*?)width="[\d.]+" height="[\d.]+"', r'<svg \1', svg, count=1)
    svg = svg.replace('<rect width=', '<rect class="bg" width=', 1)
    return (f'<figure style="width:min({w * MM_PER_PX:.1f}mm,100%)">{svg}'
            f'<figcaption>{alt}</figcaption></figure>')


body = re.sub(r'<p>\s*<img src="blob/([\w-]+)" alt="([^"]*)">\s*</p>', inline_svg, body)
body = re.sub(r'<img src="blob/([\w-]+)" alt="([^"]*)">', inline_svg, body)

# 표지: 문서 제목과 바이라인을 걷어내고 표지로 대체
body = re.sub(r'^<h1[^>]*>.*?</h1>\s*<p>Basic Harmony for Band.*?</p>', '', body, flags=re.S)
def keys_svg():
    n, out = 14, []
    W = 210 / n
    for i in range(n):
        out.append(f'<rect x="{i*W:.2f}" y="0" width="{W:.2f}" height="58" fill="#F6F4EF" stroke="#DEDBD2" stroke-width="0.25"/>')
    for i in range(n - 1):
        if i % 7 in (0, 1, 3, 4, 5):
            out.append(f'<rect x="{(i+1)*W - W*0.32:.2f}" y="0" width="{W*0.64:.2f}" height="36" fill="#26251F"/>')
    out.append(f'<rect x="{2*W+W*0.35:.2f}" y="46" width="{W*0.3:.2f}" height="{W*0.3:.2f}" rx="{W*0.15:.2f}" fill="#D85A30"/>')
    return '<svg viewBox="0 0 210 58" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + "".join(out) + '</svg>'


cover = """
<section class="cover">
  <div class="cover-top">BAND CLUB TEXTBOOK</div>
  <h1 class="cover-title">밴드를 위한<br>화성학</h1>
  <div class="cover-sub">Theory of Harmony for Band · 기초편</div>
  <div class="cover-keys">{KEYS}</div>
  <div class="cover-foot">2026</div>
</section>"""


# 장 제목: "1장. 제목" -> 장 표지형 헤더
def chap(m):
    attrs, num, title = m.group(1), m.group(2), m.group(3)
    return (f'<h2{attrs} class="chapter"><span class="chap-num">{num}</span>'
            f'<span class="chap-title">{title}</span></h2>')


body = re.sub(r'<h2([^>]*)>\s*(\d+장)\.\s*(.*?)</h2>', chap, body)
body = re.sub(r'<h2([^>]*)>들어가며</h2>', r'<h2\1 class="intro">들어가며</h2>', body)

# 팁 박스: "팁!"으로 시작하는 인용 = 팁, 나머지 인용 = 규칙 박스
body = re.sub(r'<blockquote>(\s*<p>\s*<strong>\s*팁!)', r'<blockquote class="tip">\1', body)

# 굵은 단락 하나짜리 소제목(다루는 범위, 목차 등) -> 작은 제목
body = re.sub(r'<p>\s*<strong>([^<]{1,30})</strong>\s*</p>', r'<p class="label">\1</p>', body)

css = Path("book.css").read_text(encoding="utf-8")
cover = cover.replace("{KEYS}", keys_svg())
doc = f"""<!doctype html><html lang="ko"><head><meta charset="utf-8">
<title>밴드를 위한 화성학 - 기초편</title>
<style>{css}</style>
<script src="node_modules/pagedjs/dist/paged.polyfill.js"></script>
</head><body>{cover}<main>{body}</main></body></html>"""
Path("book.html").write_text(doc, encoding="utf-8")
print("ok", len(doc))
