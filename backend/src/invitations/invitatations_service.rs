use chrono::Duration;
use serde::Deserialize;
use sqlx::SqlitePool;
use tracing::info;
use utoipa::ToSchema;
use uuid::Uuid;

use crate::{
    my_project::repo::find_project,
    people::repo::{create_person, find_person_by_user_id},
    shared::{
        email_sender::EmailSender,
        entities::{ProjectId, ProjectInvitation, UserId},
    },
};

use super::emails::{InvitedToProjectEmailParams, invited_to_project_email};
use super::project_invitations_repo::{
    delete_project_invitation, find_project_invitation_by_email_and_project_id, find_project_invitation_by_token,
    mark_project_invitation_as_sent, upsert_project_invitation,
};

const INVITATION_EXPIRATION_DAYS: i64 = 7;

#[derive(ToSchema, Deserialize, Clone, Debug)]
pub struct InvitePersonRequest {
    pub name: String,
    pub email: String,
    pub message: Option<String>,
}

pub struct InvitePersonResult {
    pub invitation: ProjectInvitation,
}

#[derive(Debug)]
pub enum InvitePersonError {
    ContextInvalid,
    DatabaseError,
    EmailError,
}

fn db_err<E: std::fmt::Debug>(e: E) -> InvitePersonError {
    tracing::error!("Database error: {:?}", e);
    InvitePersonError::DatabaseError
}

fn ctx_err<E: std::fmt::Debug>(e: E) -> InvitePersonError {
    tracing::error!("Context error: {:?}", e);
    InvitePersonError::ContextInvalid
}

pub async fn invite_person(
    pool: &SqlitePool,
    email_sender: &impl EmailSender,
    input: &InvitePersonRequest,
    inviting_user_id: UserId,
    project_id: ProjectId,
) -> Result<InvitePersonResult, InvitePersonError> {
    info!("Finding inviting person for user_id: {:?}", inviting_user_id);
    let inviting_person = find_person_by_user_id(inviting_user_id, project_id.clone(), pool)
        .await
        .map_err(ctx_err)?
        .ok_or(InvitePersonError::ContextInvalid)?;

    info!("Finding project with id: {:?}", project_id);
    let project = find_project(project_id.clone(), pool).await.map_err(ctx_err)?;

    let existing_invitation = find_project_invitation_by_email_and_project_id(project_id.id, input.email.clone(), pool)
        .await
        .map_err(db_err)?;
    info!("Has existing invitation {:?}", existing_invitation);

    let invitation_token = Uuid::new_v4().to_string();
    let expires_at = (chrono::Utc::now() + Duration::days(INVITATION_EXPIRATION_DAYS)).to_rfc3339();

    let invitation = upsert_project_invitation(
        project_id.id,
        input.email.clone(),
        input.name.clone(),
        input.message.clone(),
        invitation_token,
        expires_at,
        pool,
    )
    .await
    .map_err(db_err)?;

    info!("Created project invitation: {:?}", invitation);

    info!("Sending invitation email to: {:?}", input.email);
    let email = invited_to_project_email(
        input.email.clone(),
        InvitedToProjectEmailParams {
            project_slug: project.slug.clone(),
            invitation_token: invitation.invitation_token.clone(),
            invitee_name: input.name.clone(),
            inviter_name: inviting_person.display_name.clone(),
            project_name: project.name.clone(),
            message: input.message.clone(),
        },
    );
    email_sender.send_email(email).await.map_err(|err| {
        tracing::error!("Error sending invitation email: {:?}", err);
        InvitePersonError::EmailError
    })?;

    info!("Marking invitation {:?} as sent", invitation.id);
    mark_project_invitation_as_sent(invitation.id, pool).await.map_err(db_err)?;

    Ok(InvitePersonResult { invitation })
}

#[derive(Debug)]
pub enum AcceptInvitationError {
    InvitationExpired,
    DatabaseError,
}

pub async fn accept_invitation(pool: &SqlitePool, token: String, accepting_user_id: UserId) -> Result<(), AcceptInvitationError> {
    let invitation = find_project_invitation_by_token(token, pool).await.map_err(|e| {
        tracing::error!("Failed to find invitation by token: {:?}", e);
        AcceptInvitationError::DatabaseError
    })?;

    if invitation.has_expired(chrono::Utc::now()) {
        return Err(AcceptInvitationError::InvitationExpired);
    }

    let project = find_project(ProjectId::new(invitation.project_id), pool).await.map_err(|e| {
        tracing::error!("Failed to find project for invitation: {:?}", e);
        AcceptInvitationError::DatabaseError
    })?;

    let existing_person = find_person_by_user_id(accepting_user_id.clone(), project.typed_id(), pool)
        .await
        .map_err(|e| {
            tracing::error!("Failed to find person by user id: {:?}", e);
            AcceptInvitationError::DatabaseError
        })?;

    if existing_person.is_none() {
        create_person(project.typed_id(), accepting_user_id, invitation.invitee_name.clone(), pool)
            .await
            .map_err(|e| {
                tracing::error!("Failed to create person for accepted invitation: {:?}", e);
                AcceptInvitationError::DatabaseError
            })?;
    }

    delete_project_invitation(invitation.id, pool).await.map_err(|e| {
        tracing::error!("Failed to delete invitation: {:?}", e);
        AcceptInvitationError::DatabaseError
    })?;

    Ok(())
}

pub async fn is_invite_token_valid(token: String, pool: &SqlitePool) -> Result<(), sqlx::Error> {
    let invitation = find_project_invitation_by_token(token, pool).await?;

    if invitation.has_expired(chrono::Utc::now()) {
        return Err(sqlx::Error::RowNotFound);
    }

    Ok(())
}
