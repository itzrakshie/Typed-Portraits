export const OUT = 2400;
export type Src = CanvasImageSource & { width: number; height: number };

/** Sample the photo on a grid, then draw one character of `text` per cell.
 *  Returns false if a newer run cancelled this one. */
export async function render(cv: HTMLCanvasElement, src: Src, text: string, alive: () => boolean) {
  const seg = new Intl.Segmenter();
  const chars = Array.from(seg.segment(text.replace(/\s+/g, "")), s => s.segment);
  if (!chars.length) return false;
  const W = Math.round(Math.min(OUT, 3200 * src.width / src.height));
  const H = Math.max(16, Math.round(W * src.height / src.width));
  const cols = Math.max(1, Math.round(W / 12)), rows = Math.max(1, Math.round(H / 16));
  const s = document.createElement("canvas");
  s.width = cols; s.height = rows;
  const sx = s.getContext("2d", { willReadFrequently: true })!;
  sx.imageSmoothingQuality = "high";
  sx.drawImage(src, 0, 0, cols, rows);
  const d = sx.getImageData(0, 0, cols, rows).data;
  const lum = new Float32Array(cols * rows), seen: number[] = [];
  for (let i = 0; i < lum.length; i++) {
    lum[i] = (.2126 * d[i*4] + .7152 * d[i*4+1] + .0722 * d[i*4+2]) / 255;
    if (d[i*4+3] > 20) seen.push(lum[i]);
  }
  seen.sort((a, b) => a - b);
  // percentile stretch so flat photos still have contrast
  const lo = seen[Math.floor(seen.length * .02)] ?? 0, hi = seen[Math.floor(seen.length * .98)] ?? 1;
  const range = Math.max(.15, hi - lo);
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#100d14"; g.fillRect(0, 0, W, H);
  g.textAlign = "center"; g.textBaseline = "middle";
  const cw = W / cols, ch = H / rows;
  let n = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x, a = d[i*4+3] / 255;
      const c = chars[n++ % chars.length];
      if (a < .08) continue;
      // local contrast: push each cell away from its neighbours to keep edges
      const near = (lum[i - (x ? 1 : 0)] + lum[i + (x < cols-1 ? 1 : 0)] + (lum[i-cols] ?? lum[i]) + (lum[i+cols] ?? lum[i])) / 4;
      const L = Math.min(1, Math.max(0, (lum[i] - lo) / range + (lum[i] - near) * .9));
      const gain = Math.min((.35 + .95 * L) / Math.max(.08, lum[i]), 255 / Math.max(1, d[i*4], d[i*4+1], d[i*4+2]));
      const rgb = [0, 1, 2].map(k => Math.min(255, Math.round(d[i*4+k] * gain)));
      g.globalAlpha = a;
      g.fillStyle = `rgb(${rgb})`;
      g.font = `${L > .45 ? 700 : 400} ${ch * (.7 + .45 * L)}px "IBM Plex Mono", monospace`;
      g.fillText(c, (x + .5) * cw, (y + .5) * ch, cw * 1.15);
    }
    if (y % 8 === 7) {
      await new Promise(requestAnimationFrame);
      if (!alive()) return false;
    }
  }
  g.globalAlpha = 1;
  return true;
}
