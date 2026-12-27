import { Progress, Stack } from "@mantine/core"

export interface Level {
  id: string
  emoji: string
  name: string
  color: string
}

export interface LevelBudget {
  level: Level
  amount: number
}

interface WithValues<T> {
  item: T
  value: number
  highlightValue: number
}

interface MultiLevelProgressProps {
  levelBudgets: LevelBudget[]
  value: number
  highlightValue?: number
  h: number
  w: number
}

export default function MultiLevelProgress({ levelBudgets, value, highlightValue, h, w }: MultiLevelProgressProps) {
  highlightValue = highlightValue || 0
  const totalBudget = sumLevelBudgets(levelBudgets)
  const levelsWithValues = assignValuesToLevels(levelBudgets, value, highlightValue)

  return (
    <Stack gap={2} style={{ borderRadius: 10, overflow: "hidden" }} w={w}>
      {levelsWithValues.reverse().map(({ item: levelBudget, value: levelValue, highlightValue: levelHighlightValue }) => {
        return (
          <LevelProgress
            key={levelBudget.level.name}
            levelBudget={levelBudget}
            h={toFraction(levelBudget.amount, totalBudget) * h}
            value={levelValue}
            highlightValue={levelHighlightValue}
          />
        )
      })}
    </Stack>
  )
}

interface LevelProgress {
  levelBudget: LevelBudget
  value: number
  highlightValue?: number
  h: number
}

function LevelProgress({ levelBudget, value, highlightValue, h }: LevelProgress) {
  const { level, amount } = levelBudget
  const full = value >= amount

  highlightValue = highlightValue || 0
  const normalValue = value - highlightValue

  return (
    <Progress.Root
      size="xl"
      autoContrast
      orientation="vertical"
      h={h}
      w="100%"
      radius={0}
      bg={`color-mix(in srgb, var(--mantine-color-${level.color}-filled) 20%, var(--mantine-color-dark-4))`}
    >
      <Progress.Label style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -25%)" }}>
        {level.emoji}
      </Progress.Label>
      <Progress.Section
        key={level.name}
        value={toPercentage(normalValue, amount)}
        color={`var(--mantine-color-${level.color}-8)`}
        striped={!full}
      ></Progress.Section>
      {highlightValue > 0 && (
        <Progress.Section
          key="highlight"
          value={toPercentage(highlightValue, amount)}
          color={`var(--mantine-color-${level.color}-5)`}
          striped={!full}
        ></Progress.Section>
      )}
    </Progress.Root>
  )
}

const toFraction = (amount: number, total: number): number => (total == 0 ? 0 : amount / total)
const toPercentage = (amount: number, total: number): number => toFraction(amount, total) * 100.0
const sumLevelBudgets = (levels: LevelBudget[]) => levels.reduce((sum, level) => sum + level.amount, 0)

function assignValuesToLevels(levels: LevelBudget[], value: number, highlightValue: number): WithValues<LevelBudget>[] {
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
