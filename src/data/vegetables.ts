// The 9 vegetables, in the locked order from prompt v2 §5.
export interface Vegetable {
  id: string
  minutes: number
}

export const VEGETABLES: Vegetable[] = [
  { id: 'cucumber', minutes: 15 },
  { id: 'lemon', minutes: 10 },
  { id: 'olive', minutes: 5 },
  { id: 'carrot', minutes: 30 },
  { id: 'tomato', minutes: 25 },
  { id: 'bell-pepper', minutes: 20 },
  { id: 'cabbage', minutes: 60 },
  { id: 'beet', minutes: 50 },
  { id: 'avocado', minutes: 40 },
]

export function vegetableById(id: string): Vegetable | undefined {
  return VEGETABLES.find((v) => v.id === id)
}
