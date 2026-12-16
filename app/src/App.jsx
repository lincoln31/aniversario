import React, { useEffect, useMemo, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence, useTransform } from 'framer-motion'
import D from './data.json'
import { Reveal, Counter, Chapter, AreaChart, Heatmap, Duel, Hearts, fmt } from './ui.jsx'

/* ---------- utilidades ---------- */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const M3 = MESES.map((m) => m.slice(0, 3))
const ml = (k, i) => { const [y, m] = k.split('-'); return M3[m - 1] + (i === 0 || m === '01' ? " '" + y.slice(2) : '') }
const fecha = (k) => { const [y, m, d] = k.split('-'); return `${+d} de ${MESES[m - 1]} de ${y}` }
const mesNom = (k) => MESES[+k.split('-')[1] - 1]
const hora = (h) => `${h % 12 || 12} ${h < 12 ? 'a. m.' : 'p. m.'}`
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const ACC = { dias: 'días', dia: 'día', llegue: 'llegué', que: 'qué', como: 'cómo', mas: 'más', manana: 'mañana', esta: 'está', estas: 'estás', tu: 'tú', ti: 'ti', asi: 'así', ya: 'ya', amaneciste: 'amaneciste', cuando: 'cuándo', donde: 'dónde' }
const frase = (p) => { const w = p.split(' ').map((x, i) => (i === 0 && x === 'que') ? 'qué' : (x === 'que' ? 'que' : (ACC[x] || x))); return cap(w.join(' ')) + (w[w.length - 1] === 'mi' ? ' …' : '') }
const BASE = 'Chat de WhatsApp con Conejita/'
const url = (f) => BASE + encodeURIComponent(f)
const SEL = (typeof window !== 'undefined' && window.SELECCION) || {}
const fotos = SEL.fotos || [], videos = SEL.videos || []

const S = D.S, Y = S.yo, E = S.ella
const days = Math.round((new Date(D.last) - new Date(D.first)) / 864e5) + 1
const months = Object.keys(D.months).sort()
const edad = (() => { const d = days - 1; const y = Math.floor(d / 365), r = d - y * 365; const p = (n, u) => n + ' ' + u + (n === 1 ? '' : 's'); return y ? (p(y, 'año') + (r ? ' y ' + p(r, 'día') : '')) : p(r, 'día') })()
const tot = (k) => D.months[k].yo + D.months[k].ella
const cover = (k) => { const [y, m] = k.split('-').map(Number); const dim = new Date(y, m, 0).getDate(); let from = 1, to = dim; if (k === D.first.slice(0, 7)) from = +D.first.slice(8); if (k === D.last.slice(0, 7)) to = +D.last.slice(8); return to - from + 1 }
const perDay = (k) => tot(k) / cover(k)
const hrs = D.hours.yo.map((v, i) => v + D.hours.ella[i])
const peakH = hrs.indexOf(Math.max(...hrs))
const ph = (s, k) => s.phrases[k] || 0
const heat = D.heat
const media = (s, t) => s.media[t] || 0

/* ---------- navegación ---------- */
const CHAPS = [['inicio', 'Inicio'], ['historia', 'Cómo empezó'], ['crecimos', 'Crecimos'], ['amor', 'Temperatura'], ['duelo', 'Tú vs. yo'], ['rituales', 'Rituales'], ['idioma', 'Nuestro idioma'], ['reloj', 'Cuándo'], ['racha', 'Racha'], ['frases', 'Palabras'], ['fotos', 'Fotos'], ['fin', 'Resumen']]

function Nav() {
  const { scrollYProgress } = useScroll()
  const sx = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const [on, setOn] = useState('inicio')
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    CHAPS.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <>
      <motion.div id="bar" style={{ scaleX: sx }} />
      <nav className="side">
        {CHAPS.map(([id, t]) => <a key={id} href={'#' + id} className={on === id ? 'on' : ''}><span>{t}</span></a>)}
      </nav>
    </>
  )
}

/* ---------- héroe ---------- */
function Hero() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 120])
  const frases = D.topPhrases.map(([p]) => frase(p))
  const pol = fotos.slice(0, 3)
  return (
    <>
      <header className="hero" id="inicio">
        {pol.length > 0 && pol.map((f, i) => (
          <motion.div key={f} className="polaroid heroPol" style={{ y, rotate: [6, -5, 3][i], right: [`2%`, `20%`, `7%`][i], top: [`8%`, `42%`, `58%`][i], width: 'min(22vw,220px)' }}
            initial={{ opacity: 0, scale: 0.7, rotate: 0 }} animate={{ opacity: 1, scale: 1, rotate: [6, -5, 3][i] }} transition={{ delay: 0.6 + i * 0.25, type: 'spring', stiffness: 80 }}>
            <img src={url(f)} alt="" />
          </motion.div>
        ))}
        {pol.length === 0 && (
          <motion.svg className="heroHeart" viewBox="0 0 100 90" aria-hidden
            animate={{ scale: [1, 1.08, 1, 1.12, 1] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
            <defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff6b9a" /><stop offset="1" stopColor="#f4c27a" /></linearGradient></defs>
            <path d="M50 85 C10 55 0 35 0 22 C0 9 10 0 24 0 C36 0 45 7 50 16 C55 7 64 0 76 0 C90 0 100 9 100 22 C100 35 90 55 50 85Z" fill="url(#hg)" opacity=".9" />
          </motion.svg>
        )}
        <div className="wrap" style={{ position: 'relative', zIndex: 2 }}>
          <Reveal><div className="eyebrow">Nuestro Wrapped — desde el {fecha(D.first)}</div></Reveal>
          <Reveal delay={0.1}><h1>Esteban<span className="names"><i>&</i>Conejita</span></h1></Reveal>
          <Reveal delay={0.25}>
            <div className="bigcount" style={{ marginTop: 26 }}><Counter to={days} dur={2.4} /></div>
            <p className="lead" style={{ marginTop: 6 }}>días desde que empezamos a hablar de verdad: {edad}. {fmt(D.total)} mensajes después, todavía me sorprende cuánto tenemos para decirnos.</p>
          </Reveal>
          <Reveal delay={0.4}>
            <div style={{ marginTop: 22 }}>
              <span className="pill">💌 {fmt(D.total)} mensajes</span>
              <span className="pill">⏳ {fmt(D.sessions.hours)} horas hablando</span>
              <span className="pill">🔥 {D.streak.best} días seguidos</span>
            </div>
          </Reveal>
        </div>
      </header>
      <div className="marquee"><div>{[...frases, ...frases].map((f, i) => <span key={i}>{f}</span>)}</div></div>
    </>
  )
}

/* ---------- historia ---------- */
function Historia() {
  const ev = useMemo(() => {
    const L = D.milestones.map((m) => ({ k: m.k, t: m.label, q: m.t, w: m.who }))
    L.push({ k: D.streak.start, t: 'Empezamos a hablar todos los días', q: `Desde aquí no faltamos ni un solo día durante ${D.streak.best} días seguidos.`, w: null })
    const b = D.busiest[0]
    L.push({ k: b[0], t: 'Nuestro día más intenso', q: `${b[1].yo + b[1].ella} mensajes en 24 horas. Yo ${b[1].yo}, tú ${b[1].ella}.`, w: null })
    return L.sort((a, b) => a.k.localeCompare(b.k))
  }, [])
  return (
    <Chapter id="historia" eyebrow="capítulo uno" title={<>Todo empezó con un <em>“Estebannnnn, holi.”</em></>}
      lead={<>Los momentos que se quedaron grabados, en orden. Los encontré leyendo los {fmt(D.total)} mensajes, uno por uno.</>}>
      <div className="tl">
        {ev.map((e, i) => (
          <Reveal key={i} className="ev glass" delay={0.05}>
            <small>{fecha(e.k)}</small>
            <h3>{e.t}</h3>
            <q>{e.q}</q>
            {e.w && <div className="who">— {e.w === 'yo' ? 'Esteban' : 'Conejita'}</div>}
          </Reveal>
        ))}
      </div>
    </Chapter>
  )
}

/* ---------- crecimos ---------- */
function Crecimos() {
  const data = months.map((k, i) => ({ label: ml(k, i), v: Math.round(perDay(k)) }))
  const pages = Math.round(D.words / 350)
  const dias = Math.round(D.sessions.hours / 24)
  const typing = Math.round(D.words / 30 / 60)
  return (
    <Chapter id="crecimos" eyebrow="capítulo dos" title={<>De <em>{fmt(perDay(months[0]))}</em> mensajes al día a <em>{fmt(Math.max(...months.map(perDay)))}</em></>}
      lead={<>Empezamos el 13 de diciembre y desde entonces cada mes hablamos más que el anterior. Casi no hay bajones.</>}>
      <Reveal className="glass mt"><AreaChart data={data} id="m" /><div className="muted" style={{ marginTop: 6 }}>Promedio de mensajes por día en cada mes. Nuestro mejor mes: {mesNom(months.reduce((a, k) => (perDay(k) > perDay(a) ? k : a)))}, con {fmt(Math.max(...months.map(tot)))} mensajes en total.</div></Reveal>
      <div className="grid g3 mt">
        <Reveal className="glass"><div className="num Y" style={{ fontSize: '3rem' }}><Counter to={D.sessions.hours} /> h</div><p className="lead" style={{ marginTop: 8 }}>de conversación real (contando pausas de menos de media hora). Son <b>{dias} días enteros</b> hablando sin parar, sin dormir ni comer.</p></Reveal>
        <Reveal className="glass" delay={0.1}><div className="num E" style={{ fontSize: '3rem' }}><Counter to={D.words} /></div><p className="lead" style={{ marginTop: 8 }}>palabras escritas. Más o menos <b>{pages} páginas</b>: un libro entero, y es el nuestro.</p></Reveal>
        <Reveal className="glass" delay={0.2}><div className="num Y" style={{ fontSize: '3rem' }}><Counter to={typing} /> h</div><p className="lead" style={{ marginTop: 8 }}>solo tecleando, a 30 palabras por minuto. Nunca me pareció tiempo perdido.</p></Reveal>
      </div>
    </Chapter>
  )
}

/* ---------- amor ---------- */
function Amor() {
  const mm = months.filter((k) => D.months[k].textmsgs >= 120)
  const data = mm.map((k, i) => ({ label: ml(k, i), v: Math.round((D.months[k].aff / D.months[k].textmsgs) * 100) }))
  const ta = [ph(Y, 'Te amo'), ph(E, 'Te amo')], tq = [ph(Y, 'Te quiero'), ph(E, 'Te quiero')]
  const a = D.milestones.find((m) => m.id === 'ta_primero'), b = D.milestones.find((m) => m.id === 'ta_vuelta')
  const q1 = D.milestones.find((m) => m.id === 'tq_yo'), q2 = D.milestones.find((m) => m.id === 'tq_ella')
  const wait = Math.round((new Date(b.k) - new Date(a.k)) / 864e5)
  return (
    <Chapter id="amor" eyebrow="capítulo tres" title={<>La temperatura <em>del amor</em></>}
      lead={<>De cada 100 mensajes, ¿cuántos llevan una palabra de cariño? Empezó tímido y hoy casi <b>1 de cada 2</b> mensajes dice “amor”, “mi vida” o “te quiero”.</>}>
      <Reveal className="glass mt"><AreaChart data={data} unit="%" color="#f4c27a" id="l" /><div className="muted" style={{ marginTop: 6 }}>% de mensajes con cariño, por mes.</div></Reveal>
      <div className="grid g2 mt">
        <Reveal className="glass">
          <div className="eyebrow" style={{ fontSize: '1.3rem' }}>“te amo”</div>
          <div style={{ display: 'flex', justifyContent: 'space-around', margin: '10px 0' }}>
            <div style={{ textAlign: 'center' }}><div className="num Y" style={{ fontSize: '4rem' }}><Counter to={ta[0]} /></div><div className="muted">yo</div></div>
            <div style={{ textAlign: 'center' }}><div className="num E" style={{ fontSize: '4rem' }}><Counter to={ta[1]} /></div><div className="muted">tú</div></div>
          </div>
          <p className="lead" style={{ fontSize: '1rem' }}>Tú lo dijiste primero, el <b>{fecha(a.k)}</b>: <i>“{a.t}”</i>. Yo te lo devolví el <b>{fecha(b.k)}</b>, {wait} días después. Desde entonces ya van {ta[0] + ta[1]}.</p>
        </Reveal>
        <Reveal className="glass" delay={0.1}>
          <div className="eyebrow" style={{ fontSize: '1.3rem' }}>“te quiero” (y tq, tqm…)</div>
          <div style={{ display: 'flex', justifyContent: 'space-around', margin: '10px 0' }}>
            <div style={{ textAlign: 'center' }}><div className="num Y" style={{ fontSize: '4rem' }}><Counter to={tq[0]} /></div><div className="muted">yo</div></div>
            <div style={{ textAlign: 'center' }}><div className="num E" style={{ fontSize: '4rem' }}><Counter to={tq[1]} /></div><div className="muted">tú</div></div>
          </div>
          <p className="lead" style={{ fontSize: '1rem' }}>Yo te lo dije primero, el <b>{fecha(q1.k)}</b>. Tú el <b>{fecha(q2.k)}</b>: <i>“{q2.t}”</i>. Aparte, “te quiero ver” lo hemos dicho {D.ritC.yo['Te quiero ver'] + D.ritC.ella['Te quiero ver']} veces (esos no entran en la cuenta).</p>
        </Reveal>
      </div>
    </Chapter>
  )
}

/* ---------- duelo ---------- */
function Duelo() {
  const mx = (x) => x.toFixed(1).replace('.', ',')
  const r = D.rt
  return (
    <Chapter id="duelo" eyebrow="capítulo cuatro" title={<>Tú <em>vs.</em> yo</>}
      lead="Sin competir de verdad, pero con datos. Dorado soy yo, rosa eres tú.">
      <div className="legend"><span style={{ '--c': 'var(--gold)' }}>Esteban</span><span style={{ '--c': 'var(--rose)' }}>Conejita</span></div>
      <div className="grid g2 mt">
        <Duel title="Responder rápido (minutos, mediana)" l={r.yo.med} r={r.ella.med} lf={(v) => v + ' min'} rf={(v) => v + ' min'} invert verdict={`Yo contesto en ${r.yo.med} minutos, tú en ${r.ella.med}. Te tomas tu tiempo y yo me quedo esperando.`} />
        <Duel title="Quién abre el día" l={D.dayFirst.yo} r={D.dayFirst.ella} verdict="Casi empatados. Los dos nos buscamos desde temprano." delay={0.05} />
        <Duel title="Primer “buenos días”" l={D.buenosDias.yo} r={D.buenosDias.ella} verdict={`Yo te di los buenos días primero ${D.buenosDias.yo} veces. Despertarte con un mensaje es mi parte favorita.`} delay={0.1} />
        <Duel title="La última palabra del día" l={D.dayLast.yo} r={D.dayLast.ella} verdict="Tú siempre cierras el día. Tengo claro que contigo no se discute la última palabra." delay={0.15} />
        <Duel title="Quién se despide con “descansa”" l={D.buenasNoches.yo} r={D.buenasNoches.ella} verdict="Tú pones a dormir a los dos con más frecuencia." delay={0.2} />
        <Duel title="Preguntas hechas" l={Y.questions} r={E.questions} verdict={`Tú preguntas casi el doble. “¿Qué haces?”, “¿ya comiste?”… siempre te interesa saber de mí.`} delay={0.25} />
        <Duel title="Veces que hacemos reír al otro" l={D.S.yo.laughsCaused} r={D.S.ella.laughsCaused} verdict={`Tú me haces reír ${D.S.ella.laughsCaused} veces, yo a ti ${D.S.yo.laughsCaused}. Tienes el mejor humor que conozco.`} delay={0.3} />
        <Duel title="Perdón / disculpa" l={ph(Y, 'Perdón')} r={ph(E, 'Perdón')} verdict="Yo pido perdón mucho más. Tú casi nunca. Todavía no sé si eso es bueno para mí." delay={0.35} />
        <Duel title="Palabras por mensaje" l={Y.avgWords} r={E.avgWords} lf={mx} rf={mx} verdict="Yo escribo mensajes más largos. Tú vas directa al grano." delay={0.4} />
        <Duel title="Emojis usados" l={Y.emojiTotal} r={E.emojiTotal} verdict="Soy más de emojis. Tú los guardas para cuando de verdad cuentan." delay={0.45} />
        <Duel title="Fotos enviadas" l={media(Y, 'IMG')} r={media(E, 'IMG')} verdict="Tú me mandas más fotos. Es lo mejor que me pasa en el día." delay={0.5} />
        <Duel title="Stickers enviados" l={media(Y, 'STK')} r={media(E, 'STK')} verdict="Aquí gano yo, sin discusión." delay={0.55} />
      </div>
    </Chapter>
  )
}

/* ---------- rituales ---------- */
function Rituales() {
  const R = D.ritC
  const row = (k, title, verdict, d) => <Duel key={k} title={title} l={R.yo[k] || 0} r={R.ella[k] || 0} verdict={verdict} delay={d} />
  return (
    <Chapter id="rituales" eyebrow="capítulo cinco" title={<>Nuestros <em>rituales</em></>}
      lead="Las cosas pequeñas que repetimos cada día y que, sumadas, son lo que más me gusta de nosotros.">
      <div className="legend"><span style={{ '--c': 'var(--gold)' }}>Esteban</span><span style={{ '--c': 'var(--rose)' }}>Conejita</span></div>
      <div className="grid g2 mt">
        {row('Buenos días', 'Buenos días', 'Más de 400 veces nos hemos deseado un buen día. Cada mañana empieza con eso.', 0)}
        {row('Descansa', 'Descansa / que descanses', 'Aquí casi empatamos: ninguno se duerme sin desearle buenas noches al otro.', 0.05)}
        {row('Ya llegué', '“Ya llegué”', 'Yo aviso mucho más que llegué bien. Es mi forma de decirte que no te preocupes.', 0.1)}
        {row('¿Ya llegaste?', '“¿Ya llegaste?”', 'Y yo también soy el que más pregunta si llegaste. Me quedo tranquilo cuando me dices que sí.', 0.15)}
        {row('¿Ya comiste?', '“¿Ya comiste?”', 'Casi siempre soy yo quien pregunta si ya comiste, almorzaste o cenaste.', 0.2)}
        {row('¿Qué haces?', '“¿Qué haces?”', 'Yo pregunto qué haces el triple de veces. Siempre quiero saber de ti.', 0.25)}
        {row('Te quiero ver', '“Te quiero ver”', 'Yo lo digo mucho más. Cada vez que lo escribo es verdad.', 0.3)}
        {row('Me gustas', '“Me gustas”', 'Empate casi perfecto. Los dos seguimos con la misma ilusión del principio.', 0.35)}
      </div>
    </Chapter>
  )
}

/* ---------- idioma ---------- */
function Idioma() {
  const mxp = D.topPhrases[0][1]
  const tp = D.topPhrases.slice(0, 8)
  const nick = (s) => Object.entries(s.nick).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const nm = (s) => Math.max(...nick(s).map((x) => x[1]))
  const bad = new Set(['ademas', 'dormido', 'null'])
  const cloud = (a, c) => a.filter((w) => !bad.has(w.w)).slice(0, 9).map((w, i) => (
    <motion.span key={w.w} initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.07, type: 'spring' }}
      style={{ fontSize: `${1.1 + (w.sc / 3.9) * 1.6}rem`, color: c }}>{w.w}</motion.span>))
  const temas = Object.keys(D.topics.yo).map((k) => [k, D.topics.yo[k], D.topics.ella[k]]).sort((a, b) => b[1] + b[2] - a[1] - a[2]).slice(0, 8)
  const tm = Math.max(...temas.map((t) => t[1] + t[2]))
  return (
    <Chapter id="idioma" eyebrow="capítulo seis" title={<>Nuestro <em>idioma</em> secreto</>}
      lead="Las frases que repetimos hasta volverlas rutina, las palabras que solo uno de los dos usa, y de qué hablamos más.">
      <div className="grid g2 mt">
        <Reveal className="glass">
          <div className="eyebrow" style={{ fontSize: '1.4rem' }}>Frases que más repetimos</div>
          <ol className="rank">
            {tp.map(([p, c], i) => (
              <li key={p}><b>{i + 1}</b><div><span>{frase(p)}</span><div className="mini"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: c / mxp }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.08 }} style={{ width: '100%' }} /></div></div><small>{c} veces</small></li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="glass" delay={0.1}>
          <div className="eyebrow" style={{ fontSize: '1.4rem' }}>De qué hablamos</div>
          <ol className="rank">
            {temas.map(([k, a, b], i) => (
              <li key={k}><b>{i + 1}</b><div><span>{k}</span><div className="mini"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: (a + b) / tm }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.08 }} style={{ width: '100%' }} /></div></div><small>{a + b} mensajes</small></li>
            ))}
          </ol>
          <p className="muted" style={{ marginTop: 10 }}>La comida gana. Hablamos más de comer que de dormir.</p>
        </Reveal>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <Reveal className="glass">
          <div className="eyebrow" style={{ fontSize: '1.4rem' }}>Cómo te llamo yo</div>
          <ol className="rank">{nick(Y).map(([k, c], i) => <li key={k}><b>{i + 1}</b><div><span>{k}</span><div className="mini"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: Math.max(.04, c / nm(Y)) }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.08 }} style={{ width: '100%' }} /></div></div><small>{fmt(c)}</small></li>)}</ol>
        </Reveal>
        <Reveal className="glass" delay={0.1}>
          <div className="eyebrow" style={{ fontSize: '1.4rem' }}>Cómo me llamas tú</div>
          <ol className="rank">{nick(E).map(([k, c], i) => <li key={k}><b>{i + 1}</b><div><span>{k}</span><div className="mini"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: Math.max(.04, c / nm(E)) }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.08 }} style={{ width: '100%' }} /></div></div><small>{fmt(c)}</small></li>)}</ol>
        </Reveal>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <Reveal className="glass"><div className="eyebrow" style={{ fontSize: '1.4rem' }}>Palabras que solo yo te digo</div><div className="cloud">{cloud(D.uniq.yo, 'var(--gold)')}</div></Reveal>
        <Reveal className="glass" delay={0.1}><div className="eyebrow" style={{ fontSize: '1.4rem' }}>Palabras que solo tú me dices</div><div className="cloud">{cloud(D.uniq.ella, 'var(--rose)')}</div></Reveal>
      </div>
    </Chapter>
  )
}

/* ---------- reloj ---------- */
function Reloj() {
  return (
    <Chapter id="reloj" eyebrow="capítulo siete" title={<>Nuestra hora son las <em>{hora(peakH)}</em></>}
      lead={<>Entre las 7 y las 10 de la noche vive la mayor parte de lo que nos decimos. Los fines de semana hablamos más: <b>{D.weekend.wknAvg}</b> mensajes por día contra {D.weekend.wkdAvg} entre semana.</>}>
      <Reveal className="glass mt"><Heatmap grid={heat} /><div className="muted" style={{ marginTop: 6 }}>Cada cuadro es una hora de la semana. Más rosa, más mensajes.</div></Reveal>
      <div className="grid g3 mt">
        <Reveal className="glass"><div className="num E" style={{ fontSize: '3rem' }}><Counter to={D.madrDays} /></div><p className="lead" style={{ fontSize: '1rem', marginTop: 6 }}>noches en que los dos seguimos escribiendo después de la medianoche. Cuando pasa, ninguno se quiere ir a dormir.</p></Reveal>
        <Reveal className="glass" delay={0.1}><div className="num Y" style={{ fontSize: '3rem' }}><Counter to={D.sessions.longestDur.min} /> min</div><p className="lead" style={{ fontSize: '1rem', marginTop: 6 }}>la conversación más larga sin que pasaran más de 30 minutos entre mensajes, el {fecha(D.sessions.longestDur.k)}. Más de 8 horas con {D.sessions.longestDur.n} mensajes.</p></Reveal>
        <Reveal className="glass" delay={0.2}><div className="num E" style={{ fontSize: '3rem' }}><Counter to={D.sessions.longestN.n} /></div><p className="lead" style={{ fontSize: '1rem', marginTop: 6 }}>mensajes en una sola conversación, el {fecha(D.sessions.longestN.k)}. Casi la mitad míos y la mitad tuyos.</p></Reveal>
      </div>
    </Chapter>
  )
}

/* ---------- racha ---------- */
function Racha() {
  const cells = useMemo(() => {
    const first = new Date(D.first + 'T00:00:00'), last = new Date(D.last + 'T00:00:00')
    const c = []; for (let i = 0; i < (first.getDay() + 6) % 7; i++) c.push(null)
    const mx = Math.max(...Object.values(D.days).map((v) => v.yo + v.ella))
    for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      const v = D.days[k]; c.push({ k, t: v ? v.yo + v.ella : 0, mx })
    }
    return c
  }, [])
  const weeks = []; for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return (
    <Chapter id="racha" eyebrow="capítulo ocho" title={<><em><Counter to={D.streak.best} /></em> días sin faltar</>}
      lead={<>Desde el {fecha(D.streak.start)} no ha pasado ni un solo día sin que nos escribamos. Cada cuadro es un día de nosotros.</>}>
      <Reveal className="glass mt">
        <div className="cal">
          {weeks.map((w, i) => (
            <div className="w" key={i}>{w.map((c, j) => !c ? <b key={j} style={{ visibility: 'hidden' }} /> :
              <motion.b key={j} title={`${fecha(c.k)}: ${c.t} mensajes`} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.012 }}
                style={c.t ? { background: `rgba(255,107,154,${0.25 + 0.75 * Math.sqrt(c.t / c.mx)})` } : undefined} />)}</div>
          ))}
        </div>
        <div className="muted" style={{ marginTop: 8 }}>Hablamos en {D.activeDays} de los {days} días. Tu día más cariñoso: {fecha(D.affDay[0][0])}, con {D.affDay[0][1]} mensajes de amor.</div>
      </Reveal>
    </Chapter>
  )
}

/* ---------- frases ---------- */
function Frases() {
  const qy = D.lq.yo.find((x) => x.k === '2026-11-18') || D.lq.yo[0]
  const qe = D.lq.ella[0]
  const qy2 = D.lq.yo.find((x) => x.k === '2026-12-13')
  return (
    <Chapter id="frases" eyebrow="capítulo nueve" title={<>Lo que <em>escribimos</em> sin pensar</>}
      lead="Entre tanto mensaje, algunos dicen más que todos los números juntos.">
      <div className="grid mt" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))' }}>
        <Reveal className="glass"><p className="quote">{qe.t}</p><div className="qby">— Conejita, {fecha(qe.k)}</div></Reveal>
        <Reveal className="glass" delay={0.1}><p className="quote">{qy.t}</p><div className="qby">— Esteban, {fecha(qy.k)}</div></Reveal>
        {qy2 && <Reveal className="glass" delay={0.2}><p className="quote">{qy2.t}</p><div className="qby">— Esteban, {fecha(qy2.k)}</div></Reveal>}
        <Reveal className="glass" delay={0.3}><p className="quote">No te extrañé nadita.</p><div className="qby">— Conejita, {fecha('2026-01-21')}</div><p className="muted" style={{ marginTop: 6 }}>Spoiler: sí me extrañaba.</p></Reveal>
      </div>
    </Chapter>
  )
}

/* ---------- fotos ---------- */
function Fotos() {
  const [open, setOpen] = useState(null)
  if (!fotos.length && !videos.length) return <div id="fotos" />
  return (
    <Chapter id="fotos" eyebrow="capítulo diez" title={<>Nosotros, <em>en imágenes</em></>} lead="Solo las fotos y videos donde estamos los dos.">
      {fotos.length > 0 && <div className="mason mt">{fotos.map((f, i) => (
        <motion.img key={f} src={url(f)} loading="lazy" alt="" onClick={() => setOpen(url(f))}
          initial={{ opacity: 0, y: 30, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, delay: (i % 3) * 0.08 }} whileHover={{ scale: 1.03, rotate: i % 2 ? 1 : -1 }} />
      ))}</div>}
      {videos.length > 0 && <div className="pgrid mt">{videos.map((f) => <video key={f} src={url(f) + '#t=0.5'} controls preload="metadata" playsInline />)}</div>}
      <AnimatePresence>{open && (
        <motion.div className="lb" onClick={() => setOpen(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.img src={open} alt="" initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.85 }} />
        </motion.div>)}
      </AnimatePresence>
    </Chapter>
  )
}

/* ---------- final ---------- */
function Fin() {
  const rows = [
    ['Días', fmt(days)], ['Mensajes', fmt(D.total)], ['Horas hablando', fmt(D.sessions.hours)], ['Racha', D.streak.best + ' días'],
    ['Palabra #1', 'amor'], ['Hora favorita', hora(peakH)], ['Te amo (yo / tú)', `${ph(Y, 'Te amo')} / ${ph(E, 'Te amo')}`], ['Mes récord', cap(mesNom(months.reduce((a, k) => (tot(k) > tot(a) ? k : a))))],
  ]
  return (
    <section className="ch" id="fin">
      <div className="wrap">
        <Reveal className="ticket">
          <div className="sc">nuestro resumen</div>
          <h3>Esteban <em>&</em> Conejita</h3>
          <div className="tg">{rows.map(([a, b]) => <div key={a}><small>{a}</small><b>{b}</b></div>)}</div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="quote" style={{ marginTop: 34, textAlign: 'center' }}>Todavía falta mucho. Gracias por cada día de estos {days}, Conejita. Te quiero mucho.</p>
          <div style={{ textAlign: 'center' }}><button className="btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Volver a empezar ♥</button></div>
        </Reveal>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <div className="bg" /><div className="grain" />
      <Hearts n={16} />
      <Nav />
      <Hero />
      <Historia />
      <Crecimos />
      <Amor />
      <Duelo />
      <Rituales />
      <Idioma />
      <Reloj />
      <Racha />
      <Frases />
      <Fotos />
      <Fin />
    </>
  )
}
