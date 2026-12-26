import { useState } from "react"

export interface ActionPromiseResult {
  success: boolean
  error?: string
  login_needed?: boolean
}

export function actionSuccess(): ActionPromiseResult {
  return { success: true }
}

export function actionFailure(error: unknown): ActionPromiseResult {
  let message = "Something went wrong"
  if (error instanceof Error) {
    message = error.message
  } else if (typeof error === "string") {
    message = error
  } else if (error && typeof error === "object" && "message" in error) {
    message = String(error.message)
  }
  return { success: false, error: message }
}

export function useOnSubmitWithResult<T>(
  onSubmit: (values: T) => Promise<ActionPromiseResult>,
): [ActionPromiseResult | null, (values: T) => Promise<void>] {
  const [result, setResult] = useState<ActionPromiseResult | null>(null)

  const handleSubmit = async (values: T) => {
    const outcome = await onSubmit(values)
    setResult(outcome)
  }

  return [result, handleSubmit]
}
