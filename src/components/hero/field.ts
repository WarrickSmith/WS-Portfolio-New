// An orthographic projection of a trefoil. The two harmonics coil at
// different rates, so adjacent strands spread apart and converge again.
const TAU = 2 * Math.PI
const { sin, cos } = Math
const point = (t: number, strand: number) => {
  const angle = strand * TAU + 3 * t
  const r = 1.24 + 0.52 * cos(angle)
  const s = 1.93 + 0.43 * sin(angle)
  const x = r * sin(t) + s * sin(2 * t)
  const y = r * cos(t) - s * cos(2 * t)
  const z = -1.35 * sin(3 * t)
  return {
    x: 400 + 78 * (0.94 * x - 0.35 * y + 0.2 * z),
    y: 312 + 68 * (0.35 * x + 0.94 * y - 0.33 * z),
    depth: z / 1.35,
  }
}

// Match both layers to one coordinate system and cap the backing store on high-DPI screens.
const prepare = (canvas: HTMLCanvasElement) => {
  const scale = Math.min(2, canvas.clientWidth * window.devicePixelRatio / 800)
  canvas.width = Math.round(800 * scale)
  canvas.height = Math.round(640 * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  return ctx
}

export const paintField = (canvas: HTMLCanvasElement) => {
  const ctx = prepare(canvas)
  // Fixed seed so resizing doesn't change the composition.
  let seed = 842
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const gradient = ctx.createLinearGradient(165, 400, 660, 235)
  gradient.addColorStop(0, '#276cff')
  gradient.addColorStop(0.23, '#55bfff')
  gradient.addColorStop(0.47, '#496bff')
  gradient.addColorStop(0.7, '#875bff')
  gradient.addColorStop(1, '#e5adff')
  ctx.fillStyle = ctx.strokeStyle = gradient
  ctx.globalCompositeOperation = 'lighter'

  for (let i = 0; i < 1500; i++) {
    ctx.globalAlpha = random() ** 3 * 0.6
    const size = 0.3 + random() * 1.5
    ctx.fillRect(random() * 800, random() * 640, size, size)
  }

  for (let i = 0; i < 128; i++) {
    const strand = i / 128
    // Sections at the back of the knot have less light.
    for (let j = 0; j < 48; j++) {
      const start = j * TAU / 48
      const amount = (point(start, strand).depth + 1) / 2
      ctx.lineWidth = i % 12 === 0 ? 1 : 0.55
      ctx.globalAlpha = (0.09 + amount * 0.3) * (i % 12 === 0 ? 1.9 : 1)
      ctx.beginPath()
      for (let k = 0; k <= 10; k++) {
        const { x, y } = point(start + k * TAU / 480, strand)
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }

  for (let i = 0; i < 20000; i++) {
    const { x, y, depth } = point(random() * TAU, random())
    const spread = 1 + random() ** 6 * 86
    const size = 0.5 + random() ** 5 * 1.7
    ctx.globalAlpha = (0.25 + random() * 0.65) * (0.72 + depth * 0.28)
    ctx.fillRect(x + (random() - 0.5) * spread, y + (random() - 0.5) * spread, size, size)
  }
}

// Only the glints move. The much denser filament layer stays cached.
export const prepareLights = (canvas: HTMLCanvasElement) => {
  const ctx = prepare(canvas)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 18)
  glow.addColorStop(0, '#ffffff')
  glow.addColorStop(0.085, '#e1eeff')
  glow.addColorStop(0.2, '#8aaaff94')
  glow.addColorStop(0.82, '#6281ff00')
  return (seconds: number) => {
    ctx.clearRect(0, 0, 800, 640)
    for (let i = 0; i < 155; i++) {
      const t = i * 2.4 + seconds * (0.08 + (i % 7) * 0.012)
      const { x, y, depth } = point(t, i * 0.618)
      ctx.globalAlpha = 0.72 + depth * 0.28
      if (i % 10 === 0) {
        ctx.save()
        ctx.translate(x, y)
        ctx.fillStyle = glow
        ctx.fillRect(-18, -18, 36, 36)
        ctx.restore()
      } else {
        ctx.fillStyle = '#e8f4ff'
        ctx.fillRect(x, y, 1.7, 1.7)
      }
    }
  }
}
