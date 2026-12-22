// render.c: draws lists of simple 3D shapes as small pixel-art frames.
// Each pixel gets a material, a tone (0 outline, 1 darkest .. 5 highlight) and a depth, so colours can be swapped later.
// gcc -O3 -march=native -ffast-math -fopenmp render.c -o render -lm ; ./render prims.bin out.bin W H OX OY
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define SS 4
#define NF 32
typedef struct { float f[NF]; } Prim;   // 0 type 1 mat 2 group 3 k | 4.. params | 24 clip axis 25 lo 26 hi | 28-30 bound centre 31 bound radius
static int W, H; static float OX, OY; static const float PITCH = 0.47f;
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
int main(int c, char **v) {
  W = atoi(v[3]); H = atoi(v[4]); OX = atof(v[5]); OY = atof(v[6]); sp = sinf(PITCH); cp = cosf(PITCH);
  FILE *fi = fopen(v[1], "rb"), *fo = fopen(v[2], "wb"); int nf; if (fread(&nf, 4, 1, fi) != 1) return 1;
  int *cnt = malloc(nf*4); Prim **all = malloc(nf*sizeof *all); for (int i = 0; i < nf; i++) { if (fread(&cnt[i], 4, 1, fi) != 1) return 1; all[i] = malloc((cnt[i]+1)*sizeof(Prim)); if (cnt[i] && fread(all[i], sizeof(Prim), cnt[i], fi) != (size_t)cnt[i]) return 1; }
  unsigned char *out = malloc((size_t)nf*W*H*4); const float dx = 0, dy = cp, dz = -sp, Ln = 1/sqrtf(.52f*.52f+.62f*.62f+.78f*.78f), L[3] = {-.52f*Ln, -.62f*Ln, .78f*Ln};
  #pragma omp parallel for schedule(dynamic)
  for (int fr = 0; fr < nf; fr++) {
    const Prim *P = all[fr]; int n = cnt[fr]; unsigned char *o = out + (size_t)fr*W*H*4; memset(o, 0, W*H*4); if (!n) continue;
    float *ton = calloc(W*H, 4), *dep = malloc(W*H*4); int *mat = malloc(W*H*4), *pid = malloc(W*H*4); for (int i = 0; i < W*H; i++) { mat[i] = -1; dep[i] = 1e9f; pid[i] = -1; }
    int *ix = malloc(n*4);
    for (int ty = 0; ty < H; ty += 8) for (int tx = 0; tx < W; tx += 8) {
      int m = 0; float cu = tx+4-OX, cv = OY-(ty+4);
      for (int i = 0; i < n; i++) { const float *f = P[i].f; float u = f[28], w = f[29]*sp + f[30]*cp, r = f[31]+8.5f; if ((u-cu)*(u-cu)+(w-cv)*(w-cv) < r*r) ix[m++] = i; }
      if (!m) continue;
      for (int y = ty; y < ty+8 && y < H; y++) for (int x = tx; x < tx+8 && x < W; x++) {
        int sm[SS*SS], spd[SS*SS], ns = 0; float st[SS*SS], sde[SS*SS];
        for (int s = 0; s < SS*SS; s++) {
          float u = x + (s%SS+.5f)/SS - OX, w = OY - (y + (s/SS+.5f)/SS), p0[3] = {u, w*sp, w*cp}, t = -70, d = 0; int who = -1, hit = 0; float p[3];
          for (int k = 0; k < 90 && t < 70; k++) { p[0] = p0[0]+dx*t; p[1] = p0[1]+dy*t; p[2] = p0[2]+dz*t; d = scene(P, ix, m, p, &who); if (d < .04f) { hit = 1; break; } t += d*.85f; }
          if (!hit) continue; float g[3], e = .25f; for (int a = 0; a < 3; a++) { float q[3] = {p[0],p[1],p[2]}; q[a] += e; g[a] = scene(P, ix, m, q, 0); q[a] -= 2*e; g[a] -= scene(P, ix, m, q, 0); }
          float gl = 1/sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2]+1e-9f); for (int a = 0; a < 3; a++) g[a] *= gl;
          float q[3] = {p[0]+g[0]*3, p[1]+g[1]*3, p[2]+g[2]*3}, ao = cl(scene(P, ix, m, q, 0)/3, 0, 1), nl = g[0]*L[0]+g[1]*L[1]+g[2]*L[2], v1 = .5f+.5f*nl; int M = (int)P[who].f[1];
          float hv[3] = {L[0]-dx, L[1]-dy, L[2]-dz}, hl = 1/sqrtf(hv[0]*hv[0]+hv[1]*hv[1]+hv[2]*hv[2]), sh = cl((g[0]*hv[0]+g[1]*hv[1]+g[2]*hv[2])*hl, 0, 1);
          float b = v1*(.62f+.38f*ao); if (M == 4 || M == 5 || M == 10) b = b*.86f - .05f + .42f*powf(sh, 14); else if (M == 2) b = b*.95f + .2f*powf(sh, 10); else b = b*.97f + .03f;
          st[ns] = b; sm[ns] = M; sde[ns] = t; spd[ns++] = who;
        }
        if (ns*2 < SS*SS) continue; int bm = -1, bc = 0; for (int a = 0; a < ns; a++) { int k = 0; for (int b = 0; b < ns; b++) k += sm[b] == sm[a]; if (k > bc) { bc = k; bm = a; } }
        float s = 0, z = 0; for (int a = 0; a < ns; a++) if (sm[a] == sm[bm]) { s += st[a]; z += sde[a]; } int i = y*W+x; mat[i] = sm[bm]; ton[i] = s/bc; dep[i] = z/bc; pid[i] = spd[bm];
      }
    }
    int *tn = calloc(W*H, 4), *t2 = calloc(W*H, 4); const float T[4] = {.33f, .52f, .73f, .9f};
    for (int i = 0; i < W*H; i++) if (mat[i] >= 0) { int k = 1; while (k < 5 && ton[i] > T[k-1]) k++; tn[i] = k; }
    memcpy(t2, tn, W*H*4); const int D4[4] = {1, -1, W, -W};
    for (int y = 1; y < H-1; y++) for (int x = 1; x < W-1; x++) { int i = y*W+x; if (mat[i] < 0) continue; int same = 0, sum = 0, nb = 0; for (int k = 0; k < 4; k++) { int j = i+D4[k]; if (mat[j] == mat[i]) { nb++; same += tn[j] == tn[i]; sum += tn[j]; } } if (nb >= 3 && !same) t2[i] = (sum + nb/2)/nb; }   // drop lone pixels
    for (int y = 1; y < H-1; y++) for (int x = 1; x < W-1; x++) { int i = y*W+x; if (mat[i] < 0) continue; int dk = 0; for (int k = 0; k < 4; k++) { int j = i+D4[k]; if (mat[j] < 0) continue; float dd = dep[i]-dep[j]; if (dd > 3.2f) dk = 9; else if (pid[i] != pid[j] && dd > (mat[i] == 2 ? .75f : 1.1f) && dk < 9) dk = dk > 1 ? dk : 1; } if (dk == 9) t2[i] = 1; else if (dk) t2[i] = t2[i] > 2 ? t2[i]-1 : t2[i]; }
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int i = y*W+x; unsigned char *q = o+i*4; float z = 0; int M = -1, tt = 0; if (mat[i] >= 0) { M = mat[i]; tt = t2[i]; z = dep[i]; } else { float bz = 1e9f; for (int k = 0; k < 4; k++) { int xx = x+(k==0)-(k==1), yy = y+(k==2)-(k==3); if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; int j = yy*W+xx; if (mat[j] >= 0 && dep[j] < bz) { bz = dep[j]; M = mat[j]; } } if (M >= 0) z = bz + .6f; }
      if (M >= 0) { q[0] = M+1; q[1] = tt; q[2] = (unsigned char)cl(z*1.7f + 128, 0, 255); q[3] = 255; } }
    free(ton); free(dep); free(mat); free(pid); free(ix); free(tn); free(t2);
  }
  fwrite(out, 1, (size_t)nf*W*H*4, fo); fclose(fo); return 0;
}
