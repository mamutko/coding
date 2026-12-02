"""The house interior's textures (README, The surface: Houses): from the two AI pictures in tools/raw/
(Google image edit with the house's picture as the style reference, 2026-12-02):
  house-floor.png       -> assets/housefloor.jpg  (256 x 256, the plank floor, tiles both ways)
  house-wall-inside.png -> assets/housewall.jpg   (one plaster panel between two posts, cut at the posts' middles so
                                                   it tiles sideways; 128 x 288, one per tile of wall)
Run from the project folder: python tools/house_textures.py"""
from PIL import Image
Image.open('tools/raw/house-floor.png').convert('RGB').resize((256, 256), Image.LANCZOS).save('assets/housefloor.jpg', quality=88)
w = Image.open('tools/raw/house-wall-inside.png').convert('RGB')
w.crop((347, 0, 687, w.height)).resize((128, 288), Image.LANCZOS).save('assets/housewall.jpg', quality=88)
