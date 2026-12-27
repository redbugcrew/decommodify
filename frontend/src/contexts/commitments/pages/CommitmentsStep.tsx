import { NumberInput, Stack } from "@mantine/core"
import MultiLevelProgress, { type LevelBudget } from "../components/MultiLevelProgress"
import { useState } from "react"

export default function CommitmentsStep() {
  const [value, setValue] = useState<string | number>(0)

  const levelBudgets: LevelBudget[] = [
    {
      level: {
        id: "ktlo",
        emoji: "💡",
        name: "KTLO",
        color: "yellow",
      },
      amount: 3000,
    },
    {
      level: {
        id: "sustain",
        emoji: "🌳",
        name: "Sustain",
        color: "green",
      },
      amount: 2000,
    },
    {
      level: {
        id: "thrive",
        emoji: "🚀",
        name: "Thrive",
        color: "indigo",
      },
      amount: 4500,
    },
  ]

  const existingValue = 2000
  const yourValue = typeof value === "string" ? Number.parseFloat(value) : value

  return (
    <Stack>
      <NumberInput value={value} onChange={setValue} step={100} min={0} />
      <MultiLevelProgress levelBudgets={levelBudgets} value={existingValue + yourValue} highlightValue={yourValue} h={300} w={80} />
    </Stack>
  )
}
