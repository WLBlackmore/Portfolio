export type GridAnimationMeta = {
  cols: number
  rows: number
  fps: number
  palette: string[]
}

export type GridAnimationFactory = () => (seconds: number) => ReadonlyMap<number, {
  glyph: string
  color: string
}>
