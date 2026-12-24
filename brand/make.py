"""Builds the logo and banner sources from the cat in site/index.html, so the art has one source."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STROKE = 'fill="none" stroke="#14304a" stroke-linecap="round" stroke-linejoin="round"'
STYLES = {
    'fur': 'fill="#fff"', 'ear': 'fill="#efa9a3" opacity=".55"', 'patch': 'fill="#c47a45"', 'nose': 'fill="#efa9a3"',
    'line': f'{STROKE} stroke-width="8"', 'whisker': f'{STROKE} stroke-width="2.5" opacity=".35"', 'lid': 'fill="#f4fafc"',
    'rim': f'{STROKE} stroke-width="14"', 'pupil': 'fill="#14304a"', 'glint': 'fill="#fff"',
}

page = (ROOT / 'site/index.html').read_text()
art = re.search(r'<g id="cat-art">(.*?)\n      </g>\n    </svg>', page, re.S).group(1)
art = re.sub(r' id="eye-(good|risk)"', '', art)
good, risk = art.split('<g class="eye eye-risk">')
art = good.replace('class="iris"', 'fill="#1b86c4"') + '<g>' + risk.replace('class="iris"', 'fill="#f0a31c"')
for name, style in STYLES.items():
    art = art.replace(f'class="{name}"', style)
art = re.sub(r' class="[^"]*"', '', art)

# The logo sits in a circle of 20 to 32 px, so it is drawn apart: closed head, very large eyes, dark ground.
HEAD = 'M222 300C222 214 214 118 262 34C346 70 416 118 462 176C552 156 648 156 738 176C784 118 854 70 938 34C986 118 978 214 978 300C978 470 880 612 600 612C320 612 222 470 222 300Z'
LIDS = {406: 'M288 356C330 282 456 274 520 372C462 432 346 432 288 356Z', 794: 'M912 356C870 282 744 274 680 372C738 432 854 432 912 356Z'}


def logo_eye(x, colour):
    lid = f'transform="translate({x} 350) scale(1.32 2.05) translate({-x} -354)" d="{LIDS[x]}"'
    return (f'<clipPath id="lid{x}"><path {lid}/></clipPath><path {lid} fill="#fff"/><g clip-path="url(#lid{x})">'
            f'<circle cx="{x}" cy="350" r="114" fill="{colour}"/><ellipse cx="{x}" cy="350" rx="23" ry="92" fill="#14304a"/>'
            f'<circle cx="{x + 45}" cy="303" r="21" fill="#fff"/></g><path {lid} {STROKE} stroke-width="12"/>')


logo = (f'<clipPath id="skull"><path d="{HEAD}"/></clipPath><path fill="#fff" d="{HEAD}"/>'
        '<path fill="#f5c9c5" d="M262 210C256 168 262 128 280 84C330 110 372 142 402 176C346 184 300 190 262 210Z"/>'
        '<path fill="#f5c9c5" d="M938 210C944 168 938 128 920 84C870 110 828 142 798 176C854 184 900 190 938 210Z"/>'
        '<g clip-path="url(#skull)" fill="#c47a45"><path d="M476 140H584V160C584 200 566 226 534 240C502 226 482 200 476 170Z"/>'
        '<path d="M724 140H616V160C616 200 634 226 666 240C698 226 718 200 724 170Z"/></g>'
        + logo_eye(406, '#1b86c4') + logo_eye(794, '#f0a31c')
        + '<path fill="#efa9a3" d="M562 474C582 464 618 464 638 474C638 498 616 514 600 520C584 514 562 498 562 474Z"/>'
        f'<path {STROKE} stroke-width="12" d="M600 520V538M600 538C584 562 552 562 540 546M600 538C616 562 648 562 660 546"/>')
(ROOT / 'site/img/logo.svg').write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="#14304a"/>'
    f'<g transform="translate(-148 150) scale(1.08)">{logo}</g></svg>')
(ROOT / 'brand/logo.html').write_text(
    '<!doctype html><style>*{margin:0}img{display:block;width:1000px;height:1000px}</style><img src="../site/img/logo.svg">')
(ROOT / 'brand/banner.html').write_text(
    '<!doctype html><meta charset="utf-8"><style>@font-face{font-family:D;src:url(../site/fonts/dela-gothic-one.woff2)}'
    '@font-face{font-family:F;font-weight:400 800;src:url(../site/fonts/figtree.woff2)}*{margin:0}'
    'body{width:1500px;height:500px;overflow:hidden;background:#a9dbe6;color:#14304a;position:relative}'
    'h1{font:400 100px/1 D}p{font:600 38px/1.3 F;margin-top:20px}div{position:absolute;left:80px;top:90px}'
    'svg{position:absolute;right:-20px;bottom:0;width:720px;overflow:visible}</style>'
    f'<div><h1>ODDEYE</h1><p>Free token safety check.<br>Look with both eyes.</p></div><svg viewBox="150 0 900 560">{art}</svg>')

# Pictures for posts and for link previews. Chrome turns each page into a PNG: cards 1200x675, og 1200x630.
SITE = 'gokhanatar.github.io/oddeye'
BLUE, AMBER = '#1b86c4', '#f0a31c'
CARDS = {
    'question': ('Who can stop you from selling it?', ['Paste the token address.', 'See what the contract can do.', 'Free. No wallet needed.'], BLUE, 675),
    'powers': ('5 powers a token can hide', ['Print more tokens', 'Stop all transfers', 'Block your wallet', 'Raise the tax', 'Replace the code'], AMBER, 675),
    'rules': ('ODDEYE coin rules. Not launched yet.', ['Fixed supply', 'No team tokens, no presale', 'Launch liquidity locked', '1% tax, a quarter of it to burn', 'First 20 seconds: up to 99%'], BLUE, 675),
    'og': ('Who can stop you from selling this token?', ['Free safety check', 'No wallet needed'], BLUE, 630),
}
for key, (title, lines, dot, height) in CARDS.items():
    items = ''.join(f'<li>{line}</li>' for line in lines)
    (ROOT / f'brand/cards/{key}.html').write_text(
        '<!doctype html><meta charset="utf-8"><style>@font-face{font-family:D;src:url(../../site/fonts/dela-gothic-one.woff2)}'
        '@font-face{font-family:F;font-weight:400 800;src:url(../../site/fonts/figtree.woff2)}*{margin:0;box-sizing:border-box}'
        f'body{{width:1200px;height:{height}px;overflow:hidden;background:#a9dbe6;color:#14304a;position:relative}}'
        'h1{font:400 60px/1.12 D;width:1060px;text-wrap:balance}ul{list-style:none;padding:0;margin-top:28px;font:700 37px/1.5 F}'
        f'li::before{{content:"";display:inline-block;width:20px;height:20px;border-radius:50%;background:{dot};margin-right:18px}}'
        'main{position:absolute;left:70px;top:52px;z-index:1}b{position:absolute;left:70px;bottom:30px;font:400 26px/1 D;z-index:1}'
        'b span{font:700 26px/1 F;margin-left:18px}svg{position:absolute;right:0;bottom:0;width:540px;overflow:visible}</style>'
        f'<svg viewBox="150 0 900 560">{art}</svg><main><h1>{title}</h1><ul>{items}</ul></main><b>ODDEYE<span>{SITE}</span></b>')
