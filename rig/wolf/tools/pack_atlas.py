# Pack the rig's part images into one Spine/libGDX atlas page (MaxRects, best short side fit).
# usage: python3 pack_atlas.py IMAGES_DIR OUT_DIR NAME
import os
import sys

from PIL import Image

PAD = 2


def maxrects(sizes, W, H):
    free = [(0, 0, W, H)]
    placed = {}
    # biggest first
    for name, (w, h) in sorted(sizes.items(), key=lambda kv: -max(kv[1]) * min(kv[1])):
        w2, h2 = w + PAD, h + PAD
        best = None
        for (fx, fy, fw, fh) in free:
            if w2 <= fw and h2 <= fh:
                short = min(fw - w2, fh - h2)
                long_ = max(fw - w2, fh - h2)
                if best is None or (short, long_) < best[0]:
                    best = ((short, long_), (fx, fy))
        if best is None:
            return None
        x, y = best[1]
        placed[name] = (x, y, w, h)
        r = (x, y, w2, h2)
        nf = []
        for f in free:
            if not (r[0] < f[0] + f[2] and r[0] + r[2] > f[0] and r[1] < f[1] + f[3] and r[1] + r[3] > f[1]):
                nf.append(f)
                continue
            fx, fy, fw, fh = f
            if r[0] > fx:
                nf.append((fx, fy, r[0] - fx, fh))
            if r[0] + r[2] < fx + fw:
                nf.append((r[0] + r[2], fy, fx + fw - r[0] - r[2], fh))
            if r[1] > fy:
                nf.append((fx, fy, fw, r[1] - fy))
            if r[1] + r[3] < fy + fh:
                nf.append((fx, r[1] + r[3], fw, fy + fh - r[1] - r[3]))
        # drop rects contained in others
        free = [a for i, a in enumerate(nf)
                if not any(i != j and a[0] >= b[0] and a[1] >= b[1] and a[0] + a[2] <= b[0] + b[2]
                           and a[1] + a[3] <= b[1] + b[3] and (a != b or i > j) for j, b in enumerate(nf))]
    return placed


def main():
    src, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
    files = sorted(f for f in os.listdir(src) if f.endswith('.png'))
    ims = {os.path.splitext(f)[0]: Image.open(os.path.join(src, f)).convert('RGBA') for f in files}
    sizes = {k: im.size for k, im in ims.items()}
    for W, H in [(1024, 1024), (2048, 1024), (2048, 2048), (4096, 2048), (4096, 4096)]:
        placed = maxrects(sizes, W - PAD, H - PAD)
        if placed:
            break
    else:
        sys.exit('does not fit')
    # shrink the height to what is used (keep a multiple of 4)
    used_h = max(y + h for (x, y, w, h) in placed.values()) + PAD
    H = min(H, (used_h + 3) // 4 * 4)
    page = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k, (x, y, w, h) in placed.items():
        page.paste(ims[k], (x + PAD, y + PAD))
    os.makedirs(out, exist_ok=True)
    page.save(os.path.join(out, name + '.png'))
    lines = [name + '.png', f'size:{W},{H}', 'filter:Linear,Linear', 'pma:false']
    for k in sorted(placed):
        x, y, w, h = placed[k]
        lines += [k, f'bounds:{x + PAD},{y + PAD},{w},{h}']
    open(os.path.join(out, name + '.atlas'), 'w').write('\n'.join(lines) + '\n')
    area = sum(w * h for w, h in sizes.values())
    print(f'page {W}x{H}, {len(placed)} regions, fill {area / (W * H):.0%}')


if __name__ == '__main__':
    main()
