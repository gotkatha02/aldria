// ink.c: draws the same shapes as render.c, but as smooth cartoon art: one even ink line, flat colour, one shadow tone.
// gcc -O3 -march=native -ffast-math -fopenmp ink.c -o ink -lm ; ./ink prims.bin out.bin W H OX OY colours.bin
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define R 6                      // samples per unit
#define O 2                      // picture pixels per unit
#define NF 32
#define NM 24
typedef struct { float f[NF]; } Prim;
static float sp, cp;
static inline float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }

static float sd(const Prim *q, const float *p) {
  const float *f = q->f; float d; int t = (int)f[0];
  if (t == 0) {                                             // round cone a(4-6) b(7-9) r1(10) r2(11), flatten: axis n(12-14) scale(15)
    float ba[3] = {f[7]-f[4], f[8]-f[5], f[9]-f[6]}, pa[3] = {p[0]-f[4], p[1]-f[5], p[2]-f[6]};
    if (f[15] > 0) { float s = pa[0]*f[12] + pa[1]*f[13] + pa[2]*f[14], e = s*(f[15]-1); for (int i = 0; i < 3; i++) pa[i] += e*f[12+i]; }
    float bb = ba[0]*ba[0]+ba[1]*ba[1]+ba[2]*ba[2]+1e-6f, h = (pa[0]*ba[0]+pa[1]*ba[1]+pa[2]*ba[2])/bb, L = sqrtf(bb), c = cl(h, 0, 1);
    float x = pa[0]-ba[0]*c, y = pa[1]-ba[1]*c, z = pa[2]-ba[2]*c; d = sqrtf(x*x+y*y+z*z) - (f[10] + (f[11]-f[10])*c); if (f[15] > 0) d /= f[15] > 1 ? f[15] : 1;
    if (f[24] >= 0) { float s = h*L; d = fmaxf(d, fmaxf(f[25]-s, s-f[26])); }
    return d;
  }
  float v[3] = {p[0]-f[4], p[1]-f[5], p[2]-f[6]}, l[3];    // centre 4-6, rows of world->local 7-15, half sizes 16-18, rounding 19
  for (int i = 0; i < 3; i++) l[i] = v[0]*f[7+i*3] + v[1]*f[8+i*3] + v[2]*f[9+i*3];
  if (t == 1) { float a = l[0]/f[16], b = l[1]/f[17], c = l[2]/f[18], k0 = sqrtf(a*a+b*b+c*c), a2 = a/f[16], b2 = b/f[17], c2 = c/f[18], k1 = sqrtf(a2*a2+b2*b2+c2*c2); d = k0*(k0-1)/(k1+1e-6f); if (k0 < .05f) d = -fminf(f[16], fminf(f[17], f[18])); }
  else { float x = fabsf(l[0])-f[16], y = fabsf(l[1])-f[17], z = fabsf(l[2])-f[18], a = fmaxf(x,0), b = fmaxf(y,0), c = fmaxf(z,0); d = sqrtf(a*a+b*b+c*c) + fminf(fmaxf(x, fmaxf(y,z)), 0) - f[19]; }
  int k = (int)f[24]; if (k >= 0) d = fmaxf(d, fmaxf(f[25]-l[k], l[k]-f[26]));
  return d;
}
static float scene(const Prim *P, const int *ix, int n, const float *p, int *who) {
  float best = 1e9f; int bw = -1, i = 0;
  while (i < n) {                                           // neighbours in the list with the same group are blended smoothly
    int g = (int)P[ix[i]].f[2]; float k = P[ix[i]].f[3], d = 1e9f, m = 1e9f; int w = -1;
    for (; i < n && (int)P[ix[i]].f[2] == g; i++) { float e = sd(&P[ix[i]], p); if (e < m) { m = e; w = ix[i]; } if (k > 0 && d < 1e8f) { float h = cl(.5f+.5f*(e-d)/k, 0, 1); d = e + (d-e)*h - k*h*(1-h); } else if (e < d) d = e; }
    if (d < best) { best = d; bw = w; }
  }
  if (who) *who = bw; return best;
}
typedef struct { short m, g; unsigned char t; float z; } Px;
static float LW[3] = {.8f, .34f, .2f};                    // half widths of the ink: round the figure, between parts, small folds
int main(int c, char **v) {
  int W = atoi(v[3]), H = atoi(v[4]); float OX = atof(v[5]), OY = atof(v[6]), PITCH = 0.5236f; sp = sinf(PITCH); cp = cosf(PITCH);
  unsigned char col[NM][4][3], INK[3]; FILE *fc = fopen(v[7], "rb"); if (!fc || fread(col, 1, sizeof col, fc) != sizeof col || fread(INK, 1, 3, fc) != 3) return 2; fclose(fc);
  FILE *fi = fopen(v[1], "rb"), *fo = fopen(v[2], "wb"); int nf; if (fread(&nf, 4, 1, fi) != 1) return 1;
  int *cnt = malloc(nf*4); Prim **all = malloc(nf*sizeof *all); for (int i = 0; i < nf; i++) { if (fread(&cnt[i], 4, 1, fi) != 1) return 1; all[i] = malloc((cnt[i]+1)*sizeof(Prim)); if (cnt[i] && fread(all[i], sizeof(Prim), cnt[i], fi) != (size_t)cnt[i]) return 1; }
  const int w = W*R, h = H*R, ow = W*O, oh = H*O, S = R/O; size_t fs = (size_t)ow*oh*4; unsigned char *out = calloc(nf, fs);
  const float Ln = 1/sqrtf(.62f*.62f+.42f*.42f+.86f*.86f), L[3] = {-.62f*Ln, -.42f*Ln, .86f*Ln};
  #pragma omp parallel for schedule(dynamic)
  for (int fr = 0; fr < nf; fr++) {
    const Prim *P = all[fr]; int n = cnt[fr]; if (!n) continue; Px *px = malloc(sizeof(Px)*w*h); for (int i = 0; i < w*h; i++) { px[i].m = -1; px[i].z = 1e6f; } unsigned char *ink = calloc(w*h, 1); int *ix = malloc(n*4);
    for (int ty = 0; ty < H; ty += 4) for (int tx = 0; tx < W; tx += 4) {
      int m = 0; float cu = tx+2-OX, cv = OY-(ty+2);
      for (int i = 0; i < n; i++) { const float *f = P[i].f; float u = f[28], q = f[29]*sp + f[30]*cp, r = f[31]+4; if ((u-cu)*(u-cu)+(q-cv)*(q-cv) < r*r) ix[m++] = i; }
      if (!m) continue;
      for (int y = ty*R; y < (ty+4)*R; y++) for (int x = tx*R; x < (tx+4)*R; x++) {
        float u = (x+.5f)/R - OX, q = OY - (y+.5f)/R, p0[3] = {u, q*sp, q*cp}, t = -80, d = 0, p[3]; int who = -1, hit = 0;
        for (int k = 0; k < 90 && t < 80; k++) { p[0] = p0[0]; p[1] = p0[1]+cp*t; p[2] = p0[2]-sp*t; d = scene(P, ix, m, p, &who); if (d < .04f) { hit = 1; break; } t += d*.85f; }
        if (!hit) continue; float g[3], e = .4f; for (int a = 0; a < 3; a++) { float r[3] = {p[0],p[1],p[2]}; r[a] += e; g[a] = scene(P, ix, m, r, 0); r[a] -= 2*e; g[a] -= scene(P, ix, m, r, 0); }
        float gl = 1/sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2]+1e-9f), nl = (g[0]*L[0]+g[1]*L[1]+g[2]*L[2])*gl; int M = (int)P[who].f[1]; float r[3] = {p[0]+L[0]*4, p[1]+L[1]*4, p[2]+L[2]*4}; float oc = scene(P, ix, m, r, 0);
        Px *o = &px[y*w+x]; o->m = M; o->g = (short)P[who].f[2]; o->z = t; int metal = M == 4 || M == 5 || M == 10;
        o->t = M >= 18 ? 1 : nl < (metal ? -.02f : -.08f) || (oc < .9f && M != 8 && M != 2) ? 0 : metal && nl > .86f ? 2 : 1;
      }
    }
    int D[4] = {1, w, -1, -w}; int rr[3]; for (int k = 0; k < 3; k++) rr[k] = (int)ceilf(LW[k]*R);
    for (int y = 1; y < h-1; y++) for (int x = 1; x < w-1; x++) {
      int i = y*w+x, k = -1; const Px *a = &px[i];
      for (int q = 0; q < 4; q++) { const Px *b = &px[i+D[q]]; int s = -1; if (a->m < 0 && b->m >= 0) s = 0; else if (a->m >= 0 && b->m >= 0) { float dz = a->z - b->z; if (a->m >= 18 || b->m >= 18) s = -1; else if (dz > 7) s = 0; else if (dz > 2.2f) s = 1; else if (dz >= 0 && a->m != b->m) s = a->m == 0 && b->m == 2 ? 2 : 1; else if (dz > 1.1f && a->g != b->g) s = 2; } if (s >= 0 && (k < 0 || s < k)) k = s; }
      if (k < 0) continue; if (k == 0 && a->m >= 0) k = 1; float lw = LW[k]*R; int r = rr[k];
      for (int yy = -r; yy <= r; yy++) for (int xx = -r; xx <= r; xx++) if (xx*xx+yy*yy <= lw*lw) { int X = x+xx, Y = y+yy; if (X >= 0 && Y >= 0 && X < w && Y < h) { Px *q = &px[Y*w+X]; if (q->m >= 18 && k) continue; ink[Y*w+X] = 1; } }
    }
    unsigned char *o = out + fr*fs;
    for (int y = 0; y < oh; y++) for (int x = 0; x < ow; x++) { int s[3] = {0,0,0}, a = 0; for (int j = 0; j < S; j++) for (int i = 0; i < S; i++) { int q = (y*S+j)*w + x*S+i; const unsigned char *C; if (ink[q]) C = INK; else if (px[q].m >= 0) C = col[px[q].m][px[q].t]; else continue; a++; for (int b = 0; b < 3; b++) s[b] += C[b]; } if (a) { unsigned char *q = o + (y*ow+x)*4; for (int b = 0; b < 3; b++) q[b] = s[b]/a; q[3] = a*255/(S*S); } }
    free(px); free(ink); free(ix);
  }
  fwrite(out, fs, nf, fo); fclose(fo); return 0;
}
