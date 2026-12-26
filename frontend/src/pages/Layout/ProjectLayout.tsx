import { AppShell, Container } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { IconBrandGithub, IconHome2, IconSettings, IconUser } from "@tabler/icons-react"
import { Outlet } from "react-router-dom"
import { NavLink } from "../../components"
import { handleOwnedAppEvent, useAppSelector } from "../../store"
import packageJson from "../../../package.json"
import useWebSocket from "react-use-websocket"

import classes from "./Layout.module.css"
import { getSocketUrl } from "../../api"
import Header from "./Header"

export default function ProjectLayout() {
  const [opened, { toggle }] = useDisclosure()
  const project = useAppSelector((state) => state.project)
  const person_id = useAppSelector((state) => state.me?.person_id)

  useWebSocket(getSocketUrl(), {
    share: true,
    onOpen: (event) => {
      console.log("WebSocket connection opened", event)
    },
    onClose: () => {
      console.log("WebSocket connection closed")
    },
    onMessage: (event) => {
      console.log("WebSocket message received", event)
      if (person_id !== undefined) handleOwnedAppEvent(person_id, JSON.parse(event.data))
    },
    heartbeat: false,
  })

  return (
    <AppShell header={{ height: 60 }} navbar={{ width: 300, breakpoint: "sm", collapsed: { mobile: !opened } }} padding="md">
      <Header onToggle={toggle} opened={opened} />
      <AppShell.Navbar p={0}>
        <AppShell.Section className={classes.menu_section}>
          <NavLink label="Dashboard" href="dashboard" leftSection={<IconHome2 size={18} />} onClick={toggle} />
          {person_id && <NavLink label="Profile" href={`people/${person_id}/edit`} leftSection={<IconUser size={18} />} onClick={toggle} />}
        </AppShell.Section>

        <AppShell.Section className={classes.footer_section}>
          <NavLink
            c="dimmed"
            label={"v" + packageJson.version}
            href={packageJson.homepage + "/releases/tag/v" + packageJson.version}
            leftSection={<IconBrandGithub size={18} />}
            onClick={toggle}
          />
          <NavLink
            c="dimmed"
            label="Project settings"
            href="project_settings/edit"
            leftSection={<IconSettings size={18} />}
            onClick={toggle}
          />
        </AppShell.Section>
      </AppShell.Navbar>
      <AppShell.Main>
        <Container p={0}>{project && <Outlet />}</Container>
      </AppShell.Main>
    </AppShell>
  )
}
