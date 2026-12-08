# Resizes the chosen originals into public/images under the names the pages use.
# Strips camera/location data. Run from the project root:  python -I tools/photos.py
import json, os, sys
from PIL import Image, ImageOps

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, 'zip-extract')
dst = os.path.join(root, 'public', 'images')
os.makedirs(dst, exist_ok=True)

CHOSEN = {
    'nat-hero': 'Exile Festival 1.jfif',
    'nat-teaching': 'Teaching Foto 2022 2.jfif',
    'jonathan-priestley': 'Natalie Jonathan bigger res.jpg',
    'ayres-and-graces': 'Ayres Graces 1.jfif',
    'the-windsors': 'Mum Dad Liz Folk.jpg',
    'dave-holloway': 'Natalie and Dave.jpg',
    'nat-soloist': 'Nat and Rosie.jpg',
    'nat-jazz': 'Feathers Jazz Jam Me.jfif',
    'nat-studio': 'Bees are Buzzing 1.jfif',
}

sizes = {}
for name, original in CHOSEN.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(src, original))).convert('RGB')
    im.thumbnail((1400, 1400))
    clean = Image.new('RGB', im.size)
    clean.paste(im)  # fresh image: no EXIF carried over
    out = os.path.join(dst, name + '.jpg')
    clean.save(out, 'JPEG', quality=80, optimize=True, progressive=True)
    sizes[name] = list(clean.size)
    print(f'{name}.jpg  {clean.size[0]}x{clean.size[1]}  {os.path.getsize(out)//1024} KB')

with open(os.path.join(root, 'image-sizes.json'), 'w') as f:
    json.dump(sizes, f, indent=1)
