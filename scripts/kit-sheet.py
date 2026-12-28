"""Packs the CraftPix pictures the game uses into one sheet: public/arcade/stickfront/kit.webp and src/games/stickfront/world/kit-sheet.json.
Usage: python3 scripts/kit-sheet.py <medieval field work pack> <bush pack>   (needs Pillow)
The packs (free, see https://craftpix.net/file-licenses/) are "Free Medieval Field Work 2D Tileset for Platformer" and "Free Bush Assets Pixel Art Pack".
Only this packed sheet belongs in the repository, never the packs themselves."""
import glob, json, os, sys
from PIL import Image

field, bush = sys.argv[1:3]
E, B = 'Environment - ', 'Building - '
USE = {'barrel': E + 'Barrel', 'cask': E + 'Wooden Barrel', 'crate': E + 'Wooden Crate', 'bucket': E + 'Bucket', 'meat': E + 'Canopy', 'cart': E + 'Cart 01', 'wagon': E + 'Cart 02', 'chair': E + 'Chair', 'can': E + 'Funnel',
  'fence1': E + 'Fence 01', 'fence2': E + 'Fence 02', 'fence3': E + 'Fence 03', 'fern': E + 'Grass_01-23', 'moss': E + 'Grass_01-24', 'plant': E + 'Grass_03     ', 'mill': E + 'Handmill', 'bale': E + 'Hay 01', 'hay': E + 'Hay 02',
  'pot': E + 'Plants 01', 'sprout': E + 'Plants 02', 'onions': E + 'Plants 03', 'planter': E + 'Plants 04', 'berries': E + 'Plants 05', 'veg': E + 'Plants 06', 'plow': E + 'Plow', 'board': E + 'Quest Board',
  'rock1': E + 'Rock 01', 'rock2': E + 'Rock 02', 'rock3': E + 'Rock 03', 'rock4': E + 'Rock 04', 'sign1': E + 'Sign 01', 'sign3': E + 'Sign 03', 'table1': E + 'Table 01', 'table2': E + 'Table 02 ', 'pine': E + 'Tree 01', 'oak': E + 'Tree 02',
  'banner1': E + 'Banner 01', 'banner2': E + 'Banner 02', 'banner3': E + 'Banner 03',
  **{f'door{n}': f'{B}Door 0{n}' for n in (1, 2, 3, 4)}, **{f'gate{n}': f'{B}Wide Door 0{n}' for n in (1, 2, 3, 4)}, **{f'win{n}': f'{B}Window 0{n}' for n in (1, 2, 3, 4)}, **{f'arch{n}': f'{B}Stone Window 0{n}' for n in (1, 2, 3)}}
SCALE, pics = .64, {}
for key, name in USE.items():
    [f] = glob.glob(f'{glob.escape(field)}/**/PNG/**/*{glob.escape(name)}.png', recursive=True); i = Image.open(f).convert('RGBA'); i = i.crop(i.getbbox()); pics[key] = i.resize((max(1, round(i.width * SCALE)), max(1, round(i.height * SCALE))), Image.LANCZOS)
for n in (1, 2, 4, 5, 6, 7, 8, 9, 10):
    for m in (1, 3):
        [f] = glob.glob(f'{glob.escape(bush)}/**/Bush{n}_{m}.png', recursive=True); i = Image.open(f).convert('RGBA'); pics[f'bush{n}{"" if m == 1 else "s"}'] = i.crop(i.getbbox())
W, x, y, h, at = 1024, 0, 0, 0, {}
for k, i in sorted(pics.items(), key=lambda p: -p[1].height):
    if x + i.width + 2 > W: x, y, h = 0, y + h + 2, 0
    at[k] = [x, y, i.width, i.height]; x += i.width + 2; h = max(h, i.height)
sheet = Image.new('RGBA', (W, y + h))
for k, i in pics.items(): sheet.paste(i, at[k][:2])
sheet.save('public/arcade/stickfront/kit.webp', quality=90, alpha_quality=100, method=6)
json.dump(at, open('src/games/stickfront/world/kit-sheet.json', 'w'), separators=(',', ':')); print(len(at), sheet.size, os.path.getsize('public/arcade/stickfront/kit.webp') // 1024, 'KB')
