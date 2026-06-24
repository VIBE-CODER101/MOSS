import React from 'react'

const COLORS = ['#8cc064', '#a0d050', '#6b8f3a', '#5a7a3c', '#b8d88a']

function makeMotes(count) {
  const motes = []
  for (let i = 0; i < count; i++) {
    motes.push({
      x: Math.random() * 100,
      y: Math.random() * 100,
      r: 1.5 + Math.random() * 3,
      dur: 8 + Math.random() * 14,
      delay: Math.random() * -20,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 0.06 + Math.random() * 0.14,
      drift: (Math.random() - 0.5) * 30,
    })
  }
  return motes
}

const motes = makeMotes(22)

export default function Particles() {
  return (
    <div className="particles" aria-hidden>
      {motes.map((m, i) => (
        <div
          key={i}
          className="mote"
          style={{
            left: m.x + '%',
            bottom: -5 + '%',
            width: m.r * 2 + 'px',
            height: m.r * 2 + 'px',
            backgroundColor: m.color,
            opacity: m.alpha,
            animationDuration: m.dur + 's',
            animationDelay: m.delay + 's',
            '--drift': m.drift + 'px',
          }}
        />
      ))}
    </div>
  )
}
