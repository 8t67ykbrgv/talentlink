'use client'
import { useEffect, useRef } from 'react'

// Petit réseau de neurones orange, contenu dans sa section (léger, s'arrête hors écran).
export default function NeuralBand({ light = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, nodes = [], raf = 0, visible = true
    function size() {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height
      canvas.width = W * dpr; canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(70, Math.max(24, (W * H) / 16000)))
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: (light ? 1.4 : 1) + Math.random() * 1.8 }))
    }
    function frame() {
      ctx.clearRect(0, 0, W, H)
      for (const a of nodes) {
        if (!reduce) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1 }
      }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < 150) { ctx.strokeStyle = `rgba(${light ? '235,130,20' : '255,140,40'},${(1 - d / 150) * (light ? .55 : .35)})`; ctx.lineWidth = light ? 1.2 : 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() }
      }
      for (const a of nodes) { ctx.fillStyle = light ? 'rgba(235,120,10,.9)' : 'rgba(255,160,60,.85)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.fill() }
      if (!reduce && visible) raf = requestAnimationFrame(frame)
    }
    size(); frame()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) frame() })
    io.observe(canvas)
    window.addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
