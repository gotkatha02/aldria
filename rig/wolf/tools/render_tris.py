# Rasterize spine-core triangle dumps (from spinecheck/check.js) with the atlas page.
# usage: python3 render_tris.py TRIS_JSON ATLAS_PNG OUT_PNG [scale] [cols]
import json
import sys

import cv2
import numpy as np

tris_file, page_file, out_file = sys.argv[1:4]
S = float(sys.argv[4]) if len(sys.argv) > 4 else 0.4
COLS = int(sys.argv[5]) if len(sys.argv) > 5 else 4
X0, X1, Y0, Y1 = -700, 700, -60, 1060          # world box (y up)

data = json.load(open(tris_file))
page = cv2.imread(page_file, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255.0   # BGRA straight
page[..., :3] *= page[..., 3:4]                                                   # premultiply
W, H = int((X1 - X0) * S), int((Y1 - Y0) * S)


def render(frame):
    out = np.zeros((H, W, 4), np.float32)
    for tri in frame['tris']:
        p = np.array([[(x - X0) * S, (Y1 - y) * S] for x, y, u, v in tri['t']], np.float32)
        uv = np.array([[u, v] for x, y, u, v in tri['t']], np.float32)
        e1, e2 = p[1] - p[0], p[2] - p[0]
        if abs(e1[0] * e2[1] - e1[1] * e2[0]) < 1e-3:
            continue
        # destination bbox
        bx0, by0 = np.floor(p.min(0)).astype(int) - 2
        bx1, by1 = np.ceil(p.max(0)).astype(int) + 2
        bx0, by0, bx1, by1 = max(bx0, 0), max(by0, 0), min(bx1, W), min(by1, H)
        if bx1 <= bx0 or by1 <= by0:
            continue
        M = cv2.getAffineTransform((p - [bx0, by0]).astype(np.float32), uv)   # dst(local) -> src(page)
        patch = cv2.warpAffine(page, M, (bx1 - bx0, by1 - by0), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                               borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        mask = np.zeros((by1 - by0, bx1 - bx0), np.uint8)
        c = p.mean(0)
        grown = c + (p - c) * (1 + 1.2 / max(1.0, np.linalg.norm(p - c, axis=1).min()))   # ~1px overlap
        cv2.fillConvexPoly(mask, np.round((grown - [bx0, by0]) * 16).astype(np.int32), 255, cv2.LINE_AA, 4)
        m = (mask.astype(np.float32) / 255.0)[..., None] * tri['a']
        src = patch * m
        dst = out[by0:by1, bx0:bx1]
        dst[:] = src + dst * (1 - src[..., 3:4])
    return out


frames = [render(f) for f in data['frames']]
rows = (len(frames) + COLS - 1) // COLS
sheet = np.zeros((rows * (H + 26), COLS * W, 3), np.float32)
sheet[:] = (0.93, 0.95, 0.96)
for i, fr in enumerate(frames):
    r, c = divmod(i, COLS)
    y, x = r * (H + 26) + 26, c * W
    a = fr[..., 3:4]
    cell = sheet[y:y + H, x:x + W]
    cell[:] = fr[..., :3] + cell * (1 - a)
sheet = np.clip(sheet * 255, 0, 255).astype(np.uint8)
for i, f in enumerate(data['frames']):
    r, c = divmod(i, COLS)
    y, x = r * (H + 26) + 26, c * W
    cv2.line(sheet, (x, y + int(Y1 * S)), (x + W, y + int(Y1 * S)), (150, 150, 150), 1)
    cv2.putText(sheet, f['shot'].split(':')[0], (x + 6, y - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (50, 50, 50), 1, cv2.LINE_AA)
cv2.imwrite(out_file, sheet)
print(out_file, sheet.shape)
