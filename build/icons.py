"""Make the app icons from src/app-icon.webp, the owner's picture of the globe. Needs Pillow and numpy.
A little more teal goes round the edge so that round phone icons do not clip the paper plane."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
art = Image.open(root/"src/app-icon.webp").convert("RGB")
w = art.width; m = int(w*.06); full = w+2*m
wide = Image.fromarray(np.pad(np.asarray(art), ((m, m), (m, m), (0, 0)), mode="edge"))
edge = Image.new("L", (full, full), 255); edge.paste(0, (m, m, m+w, m+w))
icon = Image.composite(wide.filter(ImageFilter.GaussianBlur(32)), wide, edge.filter(ImageFilter.GaussianBlur(3)))
for size in (512, 192):
    icon.resize((size, size), Image.LANCZOS).save(root/f"icon-{size}.png", optimize=True)
