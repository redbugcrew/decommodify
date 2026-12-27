import { Stack } from "@mantine/core"
import type { LevelBudget } from "./types"
import LevelProgress from "./LevelProgress"
import { assignValuesToLevels } from "./utilities"

interface MultiLevelProgressProps {
  levelBudgets: LevelBudget[]
  value: number
  highlightValue?: number
  h: number
  w: number
}

export default function MultiLevelProgress({ levelBudgets, value, highlightValue, h, w }: MultiLevelProgressProps) {
  highlightValue = highlightValue || 0
  const levelsWithValues = assignValuesToLevels(levelBudgets, value, highlightValue)

  return (
    <Stack gap={2} style={{ borderRadius: 10, overflow: "hidden" }} w={w}>
      {levelsWithValues.reverse().map(({ item: levelBudget, value: levelValue, highlightValue: levelHighlightValue }) => {
        return (
          <LevelProgress
            key={levelBudget.level.name}
            levelBudget={levelBudget}
            h={h / levelBudgets.length}
            value={levelValue}
            highlightValue={levelHighlightValue}
          />
        )
      })}
    </Stack>
  )
}
