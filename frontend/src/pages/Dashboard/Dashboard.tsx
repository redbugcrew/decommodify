import { Container, Stack, Title } from "@mantine/core"
import { Anchor } from "../../components"

export default function Dashboard() {
  return (
    <Container>
      <Title order={1} mb="md">
        Dashboard
      </Title>
      <Stack gap="md">
        <Anchor href="../commitments/new">Set commitments</Anchor>
      </Stack>
    </Container>
  )
}
