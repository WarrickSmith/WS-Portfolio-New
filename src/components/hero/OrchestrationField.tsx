import { useEffect, useRef } from 'react'

/**
 * Hero canvas: a conductor node dispatching gold signals to orbiting agent nodes,
 * which report back in white. A dot field brightens around the pointer.
 * Pauses off-screen and in background tabs; draws one still frame for reduced motion.
 */

const AGENTS = ['analyst', 'pm', 'architect', 'ux', 'dev', 'qa', 'release'] as const
// Agent-to-agent hand-offs drawn as secondary edges (indexes into AGENTS).
const HANDOFFS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 4],
  [3, 4],
  [4, 5],
  [5, 6],
]

const GOLD = '255, 180, 0'
const WHITE = '242, 241, 238'

type Pulse = {
  from: number // -1 = conductor
  to: number
  start: number
  duration: number
  gold: boolean
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const OrchestrationField = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let running = false
    let visible = true
    const pointer = { x: -9999, y: -9999, tx: 0, ty: 0, px: 0, py: 0 }
    const flashes = new Array(AGENTS.length + 1).fill(0) // last slot = conductor
    const pulses: Pulse[] = []
    let lastSpawn = 0
    const t0 = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const layout = (time: number) => {
      const wide = width >= 1024
      const cx = (wide ? width * 0.73 : width * 0.5) + pointer.px
      const cy = (wide ? height * 0.47 : height * 0.36) + pointer.py
      const rx = wide ? Math.min(width * 0.19, 310) : Math.min(width * 0.38, 210)
      const ry = rx * (wide ? 0.66 : 0.72)
      const spin = reduced ? 0.4 : time * 0.00006
      const nodes = AGENTS.map((_, i) => {
        const a = spin + (i / AGENTS.length) * Math.PI * 2
        const bob = reduced ? 0 : Math.sin(time * 0.0011 + i * 1.7) * 5
        return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry + bob }
      })
      return { cx, cy, nodes, wide }
    }

    const point = (index: number, l: ReturnType<typeof layout>) =>
      index === -1 ? { x: l.cx, y: l.cy } : l.nodes[index]

    const spawn = (time: number) => {
      const roll = Math.random()
      if (roll < 0.55) {
        const to = Math.floor(Math.random() * AGENTS.length)
        pulses.push({ from: -1, to, start: time, duration: 1300 + Math.random() * 500, gold: true })
      } else if (roll < 0.8) {
        const from = Math.floor(Math.random() * AGENTS.length)
        pulses.push({ from, to: -1, start: time, duration: 1400 + Math.random() * 500, gold: false })
      } else {
        const [a, b] = HANDOFFS[Math.floor(Math.random() * HANDOFFS.length)]
        pulses.push({ from: a, to: b, start: time, duration: 1100 + Math.random() * 400, gold: true })
      }
    }

    const drawDots = () => {
      const gap = 30
      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          const d = Math.hypot(x - pointer.x, y - pointer.y)
          const near = Math.max(0, 1 - d / 190)
          const alpha = 0.05 + near * 0.32
          ctx.fillStyle = near > 0.02 ? `rgba(${GOLD}, ${alpha})` : `rgba(${WHITE}, ${alpha})`
          ctx.fillRect(x, y, 1.2, 1.2)
        }
      }
    }

    const draw = (time: number) => {
      const elapsed = time - t0
      pointer.px += (pointer.tx - pointer.px) * 0.05
      pointer.py += (pointer.ty - pointer.py) * 0.05

      ctx.clearRect(0, 0, width, height)
      drawDots()
      const l = layout(elapsed)
      const alphaScale = l.wide ? 1 : 0.55

      // Edges: conductor spokes and hand-offs
      ctx.lineWidth = 1
      l.nodes.forEach((n) => {
        const g = ctx.createLinearGradient(l.cx, l.cy, n.x, n.y)
        g.addColorStop(0, `rgba(${GOLD}, ${0.22 * alphaScale})`)
        g.addColorStop(1, `rgba(${WHITE}, ${0.06 * alphaScale})`)
        ctx.strokeStyle = g
        ctx.beginPath()
        ctx.moveTo(l.cx, l.cy)
        ctx.lineTo(n.x, n.y)
        ctx.stroke()
      })
      ctx.setLineDash([2, 6])
      ctx.strokeStyle = `rgba(${WHITE}, ${0.1 * alphaScale})`
      HANDOFFS.forEach(([a, b]) => {
        ctx.beginPath()
        ctx.moveTo(l.nodes[a].x, l.nodes[a].y)
        ctx.lineTo(l.nodes[b].x, l.nodes[b].y)
        ctx.stroke()
      })
      ctx.setLineDash([])

      // Pulses
      if (!reduced && elapsed - lastSpawn > 420) {
        spawn(elapsed)
        lastSpawn = elapsed
      }
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i]
        const t = (elapsed - p.start) / p.duration
        if (t >= 1) {
          flashes[p.to === -1 ? AGENTS.length : p.to] = 1
          pulses.splice(i, 1)
          continue
        }
        const a = point(p.from, l)
        const b = point(p.to, l)
        const rgb = p.gold ? GOLD : WHITE
        for (let k = 0; k < 7; k += 1) {
          const tk = Math.max(0, easeInOut(t) - k * 0.018)
          const x = a.x + (b.x - a.x) * tk
          const y = a.y + (b.y - a.y) * tk
          ctx.fillStyle = `rgba(${rgb}, ${(0.95 - k * 0.13) * alphaScale})`
          ctx.beginPath()
          ctx.arc(x, y, Math.max(0.6, 2.4 - k * 0.3), 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Agent nodes and labels
      ctx.font = '500 10.5px "Geist Mono Variable", ui-monospace, monospace'
      ctx.textAlign = 'center'
      l.nodes.forEach((n, i) => {
        const f = flashes[i]
        flashes[i] = Math.max(0, f - 0.025)
        if (f > 0) {
          const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 26)
          glow.addColorStop(0, `rgba(${GOLD}, ${0.35 * f * alphaScale})`)
          glow.addColorStop(1, `rgba(${GOLD}, 0)`)
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(n.x, n.y, 26, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = '#0c0c10'
        ctx.strokeStyle = `rgba(${f > 0.1 ? GOLD : WHITE}, ${(0.35 + f * 0.6) * alphaScale})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(n.x, n.y, 4.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = `rgba(${WHITE}, ${(0.32 + f * 0.6) * alphaScale})`
        ctx.fillText(AGENTS[i].toUpperCase(), n.x, n.y + 21)
      })

      // Conductor: core, ring and slow outward waves
      const cf = flashes[AGENTS.length]
      flashes[AGENTS.length] = Math.max(0, cf - 0.03)
      if (!reduced) {
        for (let w = 0; w < 2; w += 1) {
          const phase = ((elapsed / 3200 + w * 0.5) % 1)
          ctx.strokeStyle = `rgba(${GOLD}, ${(1 - phase) * 0.18 * alphaScale})`
          ctx.beginPath()
          ctx.arc(l.cx, l.cy, 14 + phase * 90, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      const core = ctx.createRadialGradient(l.cx, l.cy, 0, l.cx, l.cy, 46)
      core.addColorStop(0, `rgba(${GOLD}, ${(0.32 + cf * 0.3) * alphaScale})`)
      core.addColorStop(1, `rgba(${GOLD}, 0)`)
      ctx.fillStyle = core
      ctx.beginPath()
      ctx.arc(l.cx, l.cy, 46, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = `rgba(${GOLD}, ${0.75 * alphaScale})`
      ctx.beginPath()
      ctx.arc(l.cx, l.cy, 11, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = `rgba(${GOLD}, ${alphaScale})`
      ctx.beginPath()
      ctx.arc(l.cx, l.cy, 4, 0, Math.PI * 2)
      ctx.fill()
    }

    const loop = (time: number) => {
      draw(time)
      if (running) frame = requestAnimationFrame(loop)
    }

    const start = () => {
      if (running || reduced || !visible || document.hidden) return
      running = true
      frame = requestAnimationFrame(loop)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.tx = ((event.clientX / window.innerWidth) - 0.5) * -24
      pointer.ty = ((event.clientY / window.innerHeight) - 0.5) * -16
      if (reduced) draw(performance.now())
    }

    const onPointerLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    const onVisibility = () => (document.hidden ? stop() : start())

    resize()
    // Seed a few pulses so the first frame is already alive (and the still frame has signal).
    for (let i = 0; i < 5; i += 1) {
      pulses.push({ from: -1, to: i, start: -i * 260, duration: 1500, gold: i % 2 === 0 })
    }
    draw(reduced ? t0 + 600 : performance.now())

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      resize()
      if (!running) draw(performance.now())
    })
    ro.observe(canvas)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)
    start()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}

export default OrchestrationField
