export function starAppearance(glyph: string, color: string, phase: number, seconds: number | null) {
  const pulse = seconds === null ? 0 : Math.sin(seconds * 2.2 + phase)
  if (pulse > 0.82) return { glyph: glyph === '·' ? '•' : '✦', color: '#c8d4ff' }
  if (pulse < -0.82) return { glyph: '·', color: '#505a7b' }
  return { glyph, color }
}
