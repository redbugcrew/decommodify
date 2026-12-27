import { Select, Stack } from "@mantine/core"
import AnnotatedMultiLevelProgress from "../components/visualisation/AnnotatedMultiLevelProgress"
import { useState } from "react"
import type { LevelBudget } from "../components/visualisation/types"

export default function CommitmentsStep() {
  const [tierValue, setTier] = useState<string | null>(null)

  const levelBudgets: LevelBudget[] = [
    {
      level: {
        id: "ktlo",
        emoji: "💡",
        name: "KTLO",
        color: "yellow",
      },
      amount: 50,
    },
    {
      level: {
        id: "sustain",
        emoji: "🌳",
        name: "Sustain",
        color: "green",
      },
      amount: 200,
    },
    {
      level: {
        id: "thrive",
        emoji: "🚀",
        name: "Thrive",
        color: "indigo",
      },
      amount: 800,
    },
  ]

  const tiers = [
    { id: 1, amount: 0, label: "Nothing" },
    { id: 2, amount: 10, label: "Unwaged" },
    { id: 3, amount: 50, label: "Waged" },
    { id: 4, amount: 200, label: "Solidarity" },
  ]

  const existingValue = 20
  const yourTier = tiers.find((tier) => tier.id.toString() == tierValue)
  const yourValue = yourTier ? yourTier.amount : 0

  return (
    <Stack>
      <Select data={tiers.map((tier) => ({ label: tier.label, value: tier.id.toString() }))} value={tierValue} onChange={setTier} />
      <AnnotatedMultiLevelProgress levelBudgets={levelBudgets} value={existingValue + yourValue} highlightValue={yourValue} h={300} />
    </Stack>
  )
}
