import { Alert, Text } from "@mantine/core"
import type { ActionPromiseResult } from "./actionResult"

export function DisplayFormError({ heading }: { heading: string }) {
  return <Text c="red">{heading}</Text>
}

export function DisplayActionResult({
  result,
  handlers,
}: {
  result: ActionPromiseResult | null
  handlers?: Record<string, React.ReactNode>
}) {
  if (!result || result.success) return null

  if (handlers && result.error && handlers[result.error]) {
    return <>{handlers[result.error]}</>
  }

  return (
    <Alert color="red" variant="light">
      <Text>{result.error || "An error occurred"}</Text>
    </Alert>
  )
}
