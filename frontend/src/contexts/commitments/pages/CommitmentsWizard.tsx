import { Box, Stepper } from "@mantine/core"
import { useState } from "react"
import CommitmentsStep from "./CommitmentsStep"

export default function CommitmentsWizard() {
  const [step, setStep] = useState(1)

  return (
    <Stepper active={step} onStepClick={setStep} iconSize={32} size="lg" mt="xl">
      <Stepper.Step label="Intention">
        <Box mt="lg">Intention</Box>
      </Stepper.Step>
      <Stepper.Step label="Commitments">
        <Box mt="lg">
          <CommitmentsStep />
        </Box>
      </Stepper.Step>
      <Stepper.Step label="Payment">
        <Box mt="lg">Payment</Box>
      </Stepper.Step>
    </Stepper>
  )
}
