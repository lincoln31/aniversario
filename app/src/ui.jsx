import React, { useEffect, useRef, useState } from 'react'
import { motion, animate, useInView } from 'framer-motion'

export const fmt = (n) => Math.round(n).toLocaleString('es-CO')
const ease = [0.22, 1, 0.36, 1]

export function Reveal({ children, delay = 0, y = 34, className = '', style, as = 'div' }) {
  const M = motion[as]
  return (
    <M className={className} style={style}
      initial={{ opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease }}>
      {children}
    </M>
  )
}

export function Counter({ to, className = '', dur = 1.8, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: dur, ease, onUpdate: (x) => setV(x) })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref} className={className}>{fmt(v)}{suffix}</span>
}

export function Chapter({ id, eyebrow, title, lead, children }) {
  return (
    <section className="ch" id={id}>
      <div className="wrap">
        <Reveal><div className="eyebrow">{eyebrow}</div></Reveal>
        <Reveal delay={0.08}><h2 className="title">{title}</h2></Reveal>
        {lead && <Reveal delay={0.16}><p className="lead">{lead}</p></Reveal>}
        {children}
      </div>
    </section>
  )
}

/* smooth path through points (catmull-rom -> bezier) */
const smooth = (pts) => {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

export function AreaChart({ data, color = '#ff6b9a', unit = '', peak = true, id = 'a' }) {
  const W = 800, H = 280, L = 26, R = 30, T = 30, B = 30
  const max = Math.max(...data.map((d) => d.v), 1)
  const pts = data.map((d, i) => [L + (i * (W - L - R)) / (data.length - 1), T + (H - T - B) * (1 - d.v / max)])
  const line = smooth(pts)
  const area = `${line} L${pts[pts.length - 1][0]},${H - B} L${pts[0][0]},${H - B} Z`
  const pk = data.reduce((a, d, i) => (d.v > data[a].v ? i : a), 0)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="svgw">
      <defs>
        <linearGradient id={'g' + id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".5" /><stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={area} fill={`url(#g${id})`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.6 }} />
      <motion.path d={line} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease }} />
      {data.map((d, i) => (
        <text key={i} x={pts[i][0]} y={H - 8} textAnchor="middle">{d.label}</text>
      ))}
      {peak && (
        <motion.g initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 1.7, type: 'spring' }} style={{ transformOrigin: `${pts[pk][0]}px ${pts[pk][1]}px` }}>
          <circle cx={pts[pk][0]} cy={pts[pk][1]} r="7" fill="#fff" stroke={color} strokeWidth="3" />
          <text x={Math.min(pts[pk][0], W - 28)} y={pts[pk][1] - 14} textAnchor="middle" style={{ fill: '#fff', fontWeight: 800, fontSize: 13, opacity: 1 }}>{fmt(data[pk].v)}{unit}</text>
        </motion.g>
      )}
    </svg>
  )
}

export function Heatmap({ grid }) {
  const max = Math.max(...grid.flat())
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const cw = 30, ch = 26, L = 36, T = 6
  return (
    <svg viewBox={`0 0 ${L + 24 * cw} ${T + 7 * ch + 26}`} className="svgw">
      {grid.map((row, r) => (
        <g key={r}>
          <text x={L - 8} y={T + r * ch + ch / 2 + 4} textAnchor="end">{days[r]}</text>
          {row.map((v, c) => (
            <motion.rect key={c} x={L + c * cw + 1.5} y={T + r * ch + 1.5} width={cw - 3} height={ch - 3} rx="6"
              fill="#ff6b9a" initial={{ opacity: 0 }} whileInView={{ opacity: 0.08 + 0.92 * Math.pow(v / max, 0.6) }}
              viewport={{ once: true }} transition={{ delay: (r * 24 + c) * 0.006, duration: 0.6 }}>
              <title>{days[r]} {c}h: {v} mensajes</title>
            </motion.rect>
          ))}
        </g>
      ))}
      {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
        <text key={h} x={L + h * cw + cw / 2} y={T + 7 * ch + 18} textAnchor="middle">{h % 12 || 12}{h < 12 ? 'a' : 'p'}</text>
      ))}
    </svg>
  )
}

export function Duel({ title, l, r, lf = fmt, rf = fmt, verdict, invert = false, delay = 0 }) {
  const a = invert ? 1 / Math.max(l, 0.01) : l, b = invert ? 1 / Math.max(r, 0.01) : r
  const pl = (a / (a + b)) * 100
  return (
    <Reveal delay={delay} className="glass duel">
      <h4>{title}</h4>
      <div className="vals"><span className="num l">{lf(l)}</span><span className="num r">{rf(r)}</span></div>
      <div className="bar2">
        <motion.i className="l" style={{ width: pl + '%' }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease, delay: 0.3 }} />
        <motion.i className="r" style={{ width: 100 - pl + '%' }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease, delay: 0.3 }} />
      </div>
      <p>{verdict}</p>
    </Reveal>
  )
}

export function Hearts({ n = 14 }) {
  const items = React.useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: Math.random() * 100, s: 10 + Math.random() * 22, d: 14 + Math.random() * 16, dl: Math.random() * 14, o: 0.1 + Math.random() * 0.22, ch: ['♥', '♡', '❤'][i % 3],
  })), [n])
  return (
    <div className="petals" aria-hidden>
      {items.map((h, i) => (
        <motion.span key={i} style={{ left: h.x + '%', fontSize: h.s }}
          animate={{ y: [0, -window.innerHeight - 80], x: [0, (i % 2 ? 40 : -40)], opacity: [0, h.o, h.o, 0], rotate: [0, i % 2 ? 25 : -25] }}
          transition={{ duration: h.d, repeat: Infinity, delay: h.dl, ease: 'linear' }}>{h.ch}</motion.span>
      ))}
    </div>
  )
}
