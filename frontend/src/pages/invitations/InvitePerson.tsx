import { Stack, Title } from "@mantine/core"
import InvitePersonForm from "../../components/invitations/InvitePersonForm"
import { useAppSelector } from "../../store"
import type { InvitePersonRequest } from "../../api/Api"
import { getApi } from "../../api"
import { actionFailure, actionSuccess, type ActionPromiseResult } from "../../shared/actionResult"
import { useNavigate } from "react-router-dom"
import { notifications } from "@mantine/notifications"
import { currentProjectPath } from "../../contexts/projects"

export default function InvitePerson() {
  const project = useAppSelector((state) => state.project)
  const navigate = useNavigate()
  const projectId = project?.id

  if (!projectId) {
    console.error("Project ID is not available.")
    return null
  }

  const onSubmit = async (values: InvitePersonRequest): Promise<ActionPromiseResult> => {
    return getApi()
      .api.invitePerson(projectId, values)
      .then((response) => {
        const { invitation } = response.data
        notifications.show({
          title: "Invitation sent",
          message: `${invitation.invitee_name} has been invited successfully.`,
          color: "green",
        })
        navigate(currentProjectPath("/dashboard", project.slug))
        return actionSuccess()
      })
      .catch((error) => {
        return actionFailure(error)
      })
  }

  return (
    <Stack>
      <Title>Invite person</Title>
      <InvitePersonForm onSubmit={onSubmit} />
    </Stack>
  )
}
