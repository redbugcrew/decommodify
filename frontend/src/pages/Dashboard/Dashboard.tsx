import { Container, Stack, Title } from "@mantine/core"

export default function Dashboard() {
  return (
    <Container>
      <Title order={1} mb="md">
        Dashboard
      </Title>
      <Stack gap="md">{/* Empty dashboard for now */}</Stack>
    </Container>
  )
}
