use sqlx::SqlitePool;

use crate::{repo_utilities::InsertRecordError, shared::entities::ProjectInvitation};

pub async fn find_project_invitation_by_email_and_project_id(
    project_id: i64,
    invitee_email: String,
    pool: &SqlitePool,
) -> Result<Option<ProjectInvitation>, sqlx::Error> {
    sqlx::query_as::<_, ProjectInvitation>(
        r#"
        SELECT * FROM project_invitations
        WHERE project_id = ?
            AND lower(invitee_email) = lower(?)"#,
    )
    .bind(project_id)
    .bind(invitee_email)
    .fetch_optional(pool)
    .await
}

pub async fn find_project_invitation_by_token(token: String, pool: &SqlitePool) -> Result<ProjectInvitation, sqlx::Error> {
    let invitation = sqlx::query_as::<_, ProjectInvitation>(
        r#"
        SELECT * FROM project_invitations
        WHERE invitation_token = ?"#,
    )
    .bind(token)
    .fetch_one(pool)
    .await?;

    Ok(invitation)
}

#[allow(clippy::too_many_arguments)]
pub async fn upsert_project_invitation(
    project_id: i64,
    invitee_email: String,
    invitee_name: String,
    message: Option<String>,
    invitation_token: String,
    expires_at: String,
    pool: &SqlitePool,
) -> Result<ProjectInvitation, InsertRecordError> {
    let result = sqlx::query_as::<_, ProjectInvitation>(
        r#"
        INSERT INTO project_invitations (
            project_id,
            invitee_email,
            invitee_name,
            message,
            invitation_token,
            expires_at
        )
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(project_id, invitee_email) DO UPDATE SET
            invitee_name = excluded.invitee_name,
            message = excluded.message,
            invitation_token = excluded.invitation_token,
            expires_at = excluded.expires_at
        RETURNING *"#,
    )
    .bind(project_id)
    .bind(invitee_email)
    .bind(invitee_name)
    .bind(message)
    .bind(invitation_token)
    .bind(expires_at)
    .fetch_one(pool)
    .await?;

    Ok(result)
}

pub async fn mark_project_invitation_as_sent(invitation_id: i64, pool: &SqlitePool) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        UPDATE project_invitations
        SET sent_at = CURRENT_TIMESTAMP
        WHERE id = ?"#,
    )
    .bind(invitation_id)
    .execute(pool)
    .await?;

    Ok(())
}

pub async fn delete_project_invitation(invitation_id: i64, pool: &SqlitePool) -> Result<(), sqlx::Error> {
    sqlx::query!("DELETE FROM project_invitations WHERE id = ?", invitation_id)
        .execute(pool)
        .await?;

    Ok(())
}
