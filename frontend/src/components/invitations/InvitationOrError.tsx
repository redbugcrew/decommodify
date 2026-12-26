import { type JSX, useState, useEffect } from "react"
import { getApi } from "../../api"
import type { ProjectInvitationDetails } from "../../api/Api"
import { DisplayActionResult, actionFailure, actionSuccess, type ActionPromiseResult } from "../../shared/actionResult"

export interface InvitationOrErrorProps {
  token: string
  children: (details: ProjectInvitationDetails) => JSX.Element
  onNotFound: JSX.Element
  projectSlug: string
}

export default function InvitationOrError({ token, children, onNotFound, projectSlug }: InvitationOrErrorProps) {
  const [invitation, setInvitation] = useState<ProjectInvitationDetails | null>(null)
  const [actionResult, setActionResult] = useState<ActionPromiseResult | null>(null)

  useEffect(() => {
    getApi()
      .api.getInvitation(projectSlug, token)
      .then((response) => {
        setInvitation(response.data)
        setActionResult(actionSuccess())
      })
      .catch((error) => {
        setActionResult(actionFailure(error))
      })
  }, [token, projectSlug])

  if (actionResult) {
    if (!actionResult.success) {
      if (actionResult.error === "NotFound") {
        return onNotFound
      }
      return <DisplayActionResult result={actionResult} />
    }
  }

  if (invitation) {
    return children(invitation)
  }

  return null
}
