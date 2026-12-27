import { Progress } from "@mantine/core"
import { toPercentage } from "./utilities"
import type { LevelBudget } from "./types"

interface LevelProgressProps {
  levelBudget: LevelBudget
  value: number
  highlightValue?: number
  h: number
}

export default function LevelProgress({ levelBudget, value, highlightValue, h }: LevelProgressProps) {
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
