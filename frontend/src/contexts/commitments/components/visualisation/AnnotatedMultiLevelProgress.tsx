import { Group, Box, Text, Stack } from "@mantine/core"
import type { MultiLevelProgressProps } from "./MultiLevelProgress"
import MultiLevelProgress from "./MultiLevelProgress"
import type { LevelBudget } from "./types"
import { IconArrowNarrowLeft } from "@tabler/icons-react"

interface AnnotatedMultiLevelProgressProps extends MultiLevelProgressProps {}

export default function AnnotatedMultiLevelProgress(props: AnnotatedMultiLevelProgressProps) {
  return (
    <Group align="stretch" justify="flex-start" h={props.h} mt={10} gap={4}>
      <MultiLevelProgress {...props} />
      <LevelAnnotations levelBudgets={props.levelBudgets} />
    </Group>
  )
}

export interface LevelAnnotationProps {
  levelBudgets: LevelBudget[]
}

function LevelAnnotations({ levelBudgets }: LevelAnnotationProps) {
  const levelFraction = 1 / levelBudgets.length
  const width = 80

  return (
    <Stack pos="relative" justify="stretch" w={width} gap={0}>
      {levelBudgets.map((levelBudget, index) => {
        const levelNum = index + 1
        const percent = levelFraction * levelNum * 100
        console.log("percent", percent)
        return (
          <Group
            key={levelBudget.level.id}
            bottom={`${percent}%`}
            pos="absolute"
            display="block"
            align="flex-start"
            style={{ transform: "translate(0, 50%)" }}
            wrap="nowrap"
            gap={2}
            c="dimmed"
          >
            <IconArrowNarrowLeft size={20} style={{ padding: 0, margin: 0, verticalAlign: "center" }} />
            <Text h={20} lh={`${20}px`} display="inline-block" span>
              {levelBudget.amount.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
                minimumFractionDigits: 0,
              })}
            </Text>
          </Group>
        )
      })}
    </Stack>
  )
}
