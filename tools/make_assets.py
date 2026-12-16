#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 871 (cabine de DJ) com PIL."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTE_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"


def f(caminho, tamanho):
    return ImageFont.truetype(caminho, tamanho)


def vinil(d, cx, cy, r, rotulo, angulo):
    for i in range(r, 10, -7):
        cor = (25, 25, 25) if (i // 7) % 2 == 0 else (36, 36, 36)
        d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=cor)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(8, 8, 8), width=6)
    rl = int(r * 0.38)
    d.ellipse([cx - rl, cy - rl, cx + rl, cy + rl], fill=rotulo)
    mx = cx + (r - 18) * math.cos(angulo)
    my = cy + (r - 18) * math.sin(angulo)
    d.ellipse([mx - 7, my - 7, mx + 7, my + 7], fill=(255, 217, 160))
    d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(20, 18, 16))


def cabine(largura, altura, fase, titulo=True):
    img = Image.new("RGB", (largura, altura), (13, 12, 10))
    d = ImageDraw.Draw(img)
    if titulo:
        d.text((largura // 2, 34), "ARA 871 — DJ Assistente", font=f(SERIF_B, 40),
               fill=(255, 180, 84), anchor="mm")
        d.text((largura // 2, 72), "sets · transições harmônicas · leitura de pista",
               font=f(FONTE, 19), fill=(154, 145, 132), anchor="mm")
    topo = 110 if titulo else 30
    d.rounded_rectangle([40, topo, largura - 40, altura - 150], 22,
                        fill=(28, 24, 19), outline=(74, 66, 52), width=2)
    cy = topo + (altura - 150 - topo) // 2
    r = min(165, (altura - 150 - topo) // 2 - 46)
    vinil(d, 250, cy, r, (255, 122, 26), fase)
    vinil(d, largura - 250, cy, r, (46, 196, 182), -fase)
    d.text((250, cy - r - 26), "DECK A · Amanhecer no Terraço · 119 BPM", font=f(FONTE_B, 17),
           fill=(255, 217, 160), anchor="mm")
    d.text((largura - 250, cy - r - 26), "DECK B · Último Metrô · 120 BPM",
           font=f(FONTE_B, 17), fill=(160, 240, 230), anchor="mm")
    # mixer central
    mx0, mx1 = largura // 2 - 120, largura // 2 + 120
    d.rounded_rectangle([mx0, topo + 26, mx1, altura - 176], 14,
                        fill=(16, 14, 12), outline=(58, 52, 42), width=2)
    d.text((largura // 2, topo + 52), "M I X E R", font=f(FONTE_B, 16),
           fill=(154, 145, 132), anchor="mm")
    nivel = 4 + int(3 + 3 * math.sin(fase * 2))
    for i in range(10):
        cor = (42, 38, 32)
        if i < nivel:
            cor = (255, 77, 46) if i > 7 else (255, 180, 84) if i > 5 else (122, 199, 79)
        x = largura // 2 - 105 + i * 22
        d.rounded_rectangle([x, topo + 76, x + 16, topo + 90], 3, fill=cor)
    for j, rotulo in enumerate(["GAIN", "GRAVES", "AGUDOS"]):
        x = largura // 2 - 70 + j * 70
        d.rounded_rectangle([x - 4, topo + 120, x + 4, topo + 250], 4, fill=(38, 34, 28))
        y = topo + 140 + int(40 + 30 * math.sin(fase + j * 1.7))
        d.rounded_rectangle([x - 16, y, x + 16, y + 16], 4, fill=(201, 194, 178),
                            outline=(85, 85, 85))
        d.text((x, topo + 268), rotulo, font=f(FONTE, 12), fill=(154, 145, 132), anchor="mm")
    # crossfader deslizando com a fase
    d.text((largura // 2, altura - 252), "CROSSFADER", font=f(FONTE_B, 13),
           fill=(154, 145, 132), anchor="mm")
    d.rounded_rectangle([mx0 + 18, altura - 232, mx1 - 18, altura - 224], 4, fill=(38, 34, 28))
    cx = largura // 2 + int(70 * math.sin(fase))
    d.rounded_rectangle([cx - 12, altura - 240, cx + 12, altura - 216], 4,
                        fill=(255, 122, 26), outline=(120, 60, 10))
    # rodapé: curva de energia
    energias = [4, 5, 6, 7, 8, 9, 7, 4]
    base = altura - 42
    for i, e in enumerate(energias):
        x = 120 + i * ((largura - 240) // 8)
        h = e * 9
        cor = (255, 122, 26) if i <= fase * 2 % 9 else (90, 70, 50)
        d.rectangle([x, base - h, x + 54, base], fill=cor)
        d.text((x + 27, base + 14), str(i + 1), font=f(FONTE, 13),
               fill=(154, 145, 132), anchor="mm")
    d.text((60, base - 46), "energia", font=f(FONTE, 14), fill=(255, 180, 84))
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    cabine(1200, 760, 0.7).save(os.path.join(ASSETS, "print.png"))
    quadros = [cabine(960, 620, i * 0.55) for i in range(14)]
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
