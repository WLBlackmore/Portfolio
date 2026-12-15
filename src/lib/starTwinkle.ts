export function starAppearance(glyph: string, color: string, phase: number, seconds: number | null) {
  const pulse = seconds === null ? 0 : Math.sin(seconds * 2.2 + phase)
  if (pulse > 0.82) return { glyph: glyph === '·' ? '•' : '✦', color: '#c8d4ff' }
  if (pulse < -0.82) return { glyph: '·', color: '#505a7b' }
  return { glyph, color }
}

export function workStarAppearance(brightness: number, index: number, seconds: number | null) {
  const glyph = brightness > 0.94 ? '✦' : brightness > 0.72 ? '•' : '·'
  const color = glyph === '✦' ? '#c8d4ff' : glyph === '•' ? '#929fc5' : '#555f84'
  return starAppearance(glyph, color, index * 2.4, seconds)
}
