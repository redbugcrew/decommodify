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

interface WithValue<T> {
  item: T
  value: number
}

interface MultiLevelProgressProps {
  levelBudgets: LevelBudget[]
  value: number
  h: number
  w: number
}

export default function MultiLevelProgress({ levelBudgets, value, h, w }: MultiLevelProgressProps) {
  const totalBudget = sumLevelBudgets(levelBudgets)
  const levelsWithValue = assignValueToLevels(levelBudgets, value)

  return (
    <Stack gap={0} style={{ borderRadius: 10, overflow: "hidden" }} w={w}>
      {levelsWithValue.reverse().map(({ item: levelBudget, value: levelValue }) => {
        return (
          <LevelProgressSection
            key={levelBudget.level.name}
            levelBudget={levelBudget}
            h={toFraction(levelBudget.amount, totalBudget) * h}
            value={levelValue}
          />
        )
      })}
    </Stack>
  )
}

interface LevelProgressSectionProps {
  levelBudget: LevelBudget
  value: number
  h: number
}

function LevelProgressSection({ levelBudget, value, h }: LevelProgressSectionProps) {
  const { level, amount } = levelBudget
  const percentageValue = toPercentage(value, amount)
  const full = value >= amount

  return (
    <Progress.Root
      size="xl"
      autoContrast
      orientation="vertical"
      h={h}
      w="100%"
      radius={0}
      // bg={`color-mix(in srgb, var(--mantine-color-${level.color}-filled) 50%, black)`}
    >
      <Progress.Section key={level.name} value={percentageValue} color={level.color} striped={!full}>
        <Progress.Label>{level.emoji}</Progress.Label>
      </Progress.Section>
    </Progress.Root>
  )
}

const toFraction = (amount: number, total: number): number => (total == 0 ? 0 : amount / total)
const toPercentage = (amount: number, total: number): number => toFraction(amount, total) * 100.0
const sumLevelBudgets = (levels: LevelBudget[]) => levels.reduce((sum, level) => sum + level.amount, 0)

function assignValueToLevels(levels: LevelBudget[], value: number): WithValue<LevelBudget>[] {
  let remainingValue = value

  return levels.map((level) => {
    const levelValue = Math.min(remainingValue, level.amount)
    remainingValue -= levelValue

    return {
      item: level,
      value: levelValue,
    }
  })
}
