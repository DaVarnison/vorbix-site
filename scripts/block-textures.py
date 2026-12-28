"""Packs Kenney's Voxel Pack (CC0) into public/arcade/stickfront/blocks.png.
Usage: python3 scripts/block-textures.py <folder with the pack's png files>   (needs Pillow)
The pack: https://kenney.nl/assets/voxel-pack, as named in github.com/minetest-mods/voxelpack_by_kenney"""
import re, sys
from PIL import Image, ImageOps

src, S = sys.argv[1].rstrip('/') + '/', 16
tiles = re.findall(r"'(\w+)'", re.search(r'TILES = \[(.*?)\]', open('src/games/stickfront/land.js').read(), re.S)[1])
def im(n):
    i = Image.open(f'{src}{n}.png').convert('RGBA')
    assert i.width >= 48, f'{n} is not one of Kenney\'s tiles' # the 16 px extras in that repository come from other people
    return i.crop((0, 0, i.width, i.width)).resize((S, S), Image.BOX)
over = lambda a, *b: [a := Image.alpha_composite(a, x) for x in b][-1]
def tint(i, c):
    g = ImageOps.autocontrast(i.convert('L'), cutoff=1).point(lambda v: 150 + v * 105 // 255)
    return Image.merge('RGBA', [g.point(lambda v, k=k: v * k // 255) for k in c] + [i.getchannel('A')])
def flower(c):
    i = Image.new('RGBA', (S, S))
    for y in range(9, S): i.putpixel((8, y), (44, 150, 82, 255))
    for x, y in ((6, 13), (7, 14), (10, 12), (9, 13)): i.putpixel((x, y), (44, 150, 82, 255))
    for x, y in ((8, 5), (7, 6), (9, 6), (6, 7), (10, 7), (7, 8), (9, 8), (8, 9), (7, 5), (9, 5), (6, 6), (10, 6), (6, 8), (10, 8)): i.putpixel((x, y), (*c, 255))
    for x, y in ((8, 6), (7, 7), (8, 7), (9, 7), (8, 8)): i.putpixel((x, y), (255, 226, 110, 255))
    return i
D = 'default_'
special = {
    'grass_side': lambda: over(im(D + 'dirt'), im(D + 'grass_side')), 'plank': lambda: im(D + 'wood'), 'log': lambda: im(D + 'tree'), 'log_top': lambda: im(D + 'tree_top'),
    'leaf': lambda: im(D + 'leaves_simple'), 'blossom': lambda: tint(im(D + 'leaves_simple'), (255, 176, 208)), 'block': lambda: im(D + 'stone_block'), 'brick': lambda: im(D + 'stone_brick'),
    'mossy': lambda: im(D + 'mossycobble'), 'pine_plank': lambda: im(D + 'pine_wood'), 'dark_plank': lambda: im(D + 'junglewood'), 'water': lambda: tint(im(D + 'water_source'), (92, 178, 240)),
    'skystone': lambda: over(im(D + 'stone'), im(D + 'mineral_diamond')), 'coal': lambda: over(im(D + 'stone'), im(D + 'mineral_coal')), 'gold': lambda: over(im(D + 'stone'), im(D + 'mineral_gold')),
    'lava': lambda: im(D + 'lava_source'), 'sandstone': lambda: im(D + 'sandstone'), 'sand_brick': lambda: im(D + 'sandstone_brick'), 'sand_block': lambda: im(D + 'sandstone_block'),
    'snow_side': lambda: over(im(D + 'dirt'), im(D + 'snow_side')), 'basalt': lambda: tint(im(D + 'cobble'), (104, 88, 108)), 'red_rock': lambda: im(D + 'desert_cobble'),
    'crystal': lambda: tint(im(D + 'ice'), (150, 244, 255)), 'roof': lambda: tint(im(D + 'brick'), (150, 118, 232)), 'teal_roof': lambda: tint(im(D + 'brick'), (70, 200, 190)),
    'bedrock': lambda: im(D + 'obsidian'), 'plaster': lambda: im(D + 'silver_sandstone'), 'hay': lambda: tint(im(D + 'dry_grass'), (250, 210, 90)), 'path': lambda: tint(im(D + 'sand'), (224, 190, 140)),
    'tuft': lambda: im(D + 'grass_2'), 'tall_grass': lambda: im(D + 'grass_4'), 'dandelion': lambda: flower((255, 250, 240)), 'rose': lambda: flower((236, 92, 98)), 'viola': lambda: flower((150, 118, 232)),
    'mushroom': lambda: im('flowers_mushroom_red'), 'wheat': lambda: im('farming_wheat_8'), 'torch': lambda: im(D + 'torch_on_floor'),
    **{c: (lambda v=v: tint(im(D + 'clay'), v)) for c, v in dict(purple=(118, 92, 222), white=(255, 252, 244), blue=(84, 140, 226), pink=(255, 150, 176), yellow=(255, 214, 92), red=(226, 84, 74), cyan=(60, 196, 188), grey=(168, 170, 184)).items()},
}
sheet = Image.new('RGBA', (S * 8, S * -(-len(tiles) // 8)))
for i, t in enumerate(tiles): sheet.paste(special[t]() if t in special else im(D + t), (i % 8 * S, i // 8 * S))
sheet.save('public/arcade/stickfront/blocks.png', optimize=True); print(len(tiles), 'tiles', sheet.size)
