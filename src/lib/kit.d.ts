export class Grid {
  constructor(cols: number, rows: number)
  clear(): void
  get(x: number, y: number): string
  set(x: number, y: number, glyph: string, color: string): void
  text(x: number, y: number, value: string, color: string): void
  frame(): ReadonlyMap<number, { glyph: string; color: string }>
}

export function rng(seed: number): () => number
