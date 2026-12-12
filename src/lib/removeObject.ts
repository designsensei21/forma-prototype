/**
 * In-browser removal of a painted area (e.g. an existing sofa) from a room photo.
 * Each row is rebuilt from the visible pixels either side, so walls, skirting and the floor line continue straight across.
 * Works best on plain walls and floors; busy patterns will look soft.
 */
export async function removePaintedArea(src: string, mask: HTMLCanvasElement): Promise<string> {
  const img = await loadImage(src)
  const scale = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.round(img.naturalWidth * scale)
  const h = Math.round(img.naturalHeight * scale)

  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const px = data.data

  const mc = document.createElement('canvas')
  mc.width = w
  mc.height = h
  const mctx = mc.getContext('2d')!
  mctx.drawImage(mask, 0, 0, w, h)
  const mdata = mctx.getImageData(0, 0, w, h).data
  const masked = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) masked[i] = mdata[i * 4 + 3] > 40 ? 1 : 0

  const sample = (x: number, y0: number, y1: number) => {
    let r = 0, g = 0, b = 0, n = 0
    for (let y = Math.max(0, y0); y < Math.min(h, y1); y++) {
      const i = y * w + x
      if (masked[i]) continue
      r += px[i * 4]; g += px[i * 4 + 1]; b += px[i * 4 + 2]; n++
    }
    return n ? [r / n, g / n, b / n] : null
  }

  // 1. Row fill: blend from the visible pixels left and right of each painted run, so the wall, skirting and floor line
  //    reconnect straight across behind the sofa (even when they run at an angle in perspective).
  const side = (x: number, y: number, dir: 1 | -1) => {
    let r = 0, g = 0, b = 0, n = 0
    for (let k = 2; k < 10; k++) {
      const xx = x + dir * k
      if (xx < 0 || xx >= w) break
      const i = y * w + xx
      if (masked[i]) continue
      r += px[i * 4]; g += px[i * 4 + 1]; b += px[i * 4 + 2]; n++
    }
    return n ? [r / n, g / n, b / n] : null
  }
  for (let y = 0; y < h; y++) {
    let x = 0
    while (x < w) {
      if (!masked[y * w + x]) { x++; continue }
      const start = x
      while (x < w && masked[y * w + x]) x++
      const end = x // exclusive
      const L = side(start, y, -1)
      const Rr = side(end - 1, y, 1)
      const a = L ?? Rr ?? sample(start, y - 16, y - 2) ?? [200, 200, 200]
      const z = Rr ?? L ?? a
      const len = Math.max(1, end - start)
      for (let xx = start; xx < end; xx++) {
        const t = (xx - start) / len
        const i = (y * w + xx) * 4
        px[i] = a[0] * (1 - t) + z[0] * t
        px[i + 1] = a[1] * (1 - t) + z[1] * t
        px[i + 2] = a[2] * (1 - t) + z[2] * t
      }
    }
  }

  // 2. Light vertical smoothing over filled pixels only, to remove row-to-row noise without blurring the floor line much.
  const R = 2
  const copy = new Uint8ClampedArray(px)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!masked[y * w + x]) continue
      let r = 0, g = 0, b = 0, n = 0
      for (let k = -R; k <= R; k++) {
        const yy = y + k
        if (yy < 0 || yy >= h || !masked[yy * w + x]) continue
        const i = (yy * w + x) * 4
        r += copy[i]; g += copy[i + 1]; b += copy[i + 2]; n++
      }
      const i = (y * w + x) * 4
      px[i] = r / n; px[i + 1] = g / n; px[i + 2] = b / n
    }
  }

  // 3. A little grain so the patch doesn't look airbrushed.
  for (let i = 0; i < w * h; i++) {
    if (!masked[i]) continue
    const n = (Math.random() - 0.5) * 5
    px[i * 4] += n; px[i * 4 + 1] += n; px[i * 4 + 2] += n
  }

  ctx.putImageData(data, 0, 0)
  const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.9))
  return URL.createObjectURL(blob)
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = rej
    i.src = src
  })
}
