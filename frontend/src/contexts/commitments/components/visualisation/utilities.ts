import type { LevelBudget } from "./types"

export const toFraction = (amount: number, total: number): number => (total == 0 ? 0 : amount / total)
export const toPercentage = (amount: number, total: number): number => toFraction(amount, total) * 100.0

interface WithValues<T> {
  item: T
  value: number
  highlightValue: number
}

export function assignValuesToLevels(levels: LevelBudget[], value: number, highlightValue: number): WithValues<LevelBudget>[] {
  let remainingValue = value

  const withoutHighlight = levels.map((level) => {
    const levelValue = Math.min(remainingValue, level.amount)
    remainingValue -= levelValue

    return {
      item: level,
      value: levelValue,
      highlightValue: 0,
    }
  })

  if (highlightValue == 0) return withoutHighlight

  let remainingHighlightValue = highlightValue

  const withHighlight = withoutHighlight
    .reverse()
    .map((level) => {
      const levelHighlightValue = Math.min(remainingHighlightValue, level.value)
      remainingHighlightValue -= levelHighlightValue

      return { ...level, highlightValue: levelHighlightValue }
    })
    .reverse()

  return withHighlight
}
