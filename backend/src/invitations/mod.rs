use axum::{Extension, Json, extract::Path, http::StatusCode, response::IntoResponse};
use resend_rs::Resend;
use serde::Serialize;
use sqlx::SqlitePool;
use tracing::info;
use utoipa::ToSchema;
use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    auth::auth_backend::AuthSession,
    invitations::{
        invitatations_service::{AcceptInvitationError, InvitePersonError, InvitePersonRequest},
        project_invitations_repo::find_project_invitation_by_token,
    },
    my_project::repo::find_project,
    shared::{
        email_sender::ResendEmailSender,
        entities::{Project, ProjectId, ProjectInvitation, UserId},
    },
};

mod emails;
mod invitatations_service;
mod project_invitations_repo;
pub use self::invitatations_service::is_invite_token_valid;

pub fn router() -> OpenApiRouter {
    OpenApiRouter::new()
        .routes(routes!(invite_person))
        .routes(routes!(accept_invitation))
}

#[derive(Serialize, ToSchema)]
struct InvitePersonResponse {
    invitation: ProjectInvitation,
}

#[utoipa::path(post, path = "/invitation/new",
    request_body(content = InvitePersonRequest, content_type = "application/json"),
    params(
        ("project_id" = i64, Path, description = "Project ID")
    ),
    responses(
        (status = 200, body = InvitePersonResponse),
        (status = INTERNAL_SERVER_ERROR, description = "Internal server error", body = ()),
        (status = BAD_REQUEST,  body = String),
    ),
)]
pub async fn invite_person(
    Path(project_id): Path<i64>,
    Extension(pool): Extension<SqlitePool>,
    auth_session: AuthSession,
    Extension(resend): Extension<Resend>,
    Json(input): Json<InvitePersonRequest>,
) -> impl IntoResponse {
    tracing::info!("Inviting person: {:?}", input);

    let current_user_id = match auth_session.user().await {
        Some(user) => UserId::new(user.id),
        None => return (StatusCode::UNAUTHORIZED, "Unauthorized").into_response(),
    };

    let result = invitatations_service::invite_person(
        &pool,
        &ResendEmailSender::new(resend),
        &input,
        current_user_id,
        ProjectId::new(project_id),
    )
    .await;

    let result = match result {
        Ok(result) => result,
        Err(InvitePersonError::ContextInvalid) => {
            return (StatusCode::INTERNAL_SERVER_ERROR, "Internal server error").into_response();
        }
        Err(InvitePersonError::DatabaseError) => {
            return (StatusCode::INTERNAL_SERVER_ERROR, "Internal server error").into_response();
        }
        Err(InvitePersonError::EmailError) => {
            return (StatusCode::INTERNAL_SERVER_ERROR, "Failed to send invitation email").into_response();
        }
    };

    let response = InvitePersonResponse {
        invitation: result.invitation,
    };

    (StatusCode::OK, Json(response)).into_response()
}

#[derive(Serialize, ToSchema)]
pub struct ProjectInvitationDetails {
    pub invitation: ProjectInvitation,
    pub project: Project,
}

#[utoipa::path(
    get,
    path = "/invitation/{token}",
    responses(
        (status = 200, body = ProjectInvitationDetails),
        (status = INTERNAL_SERVER_ERROR, description = "Internal server error", body = ()),
        (status = BAD_REQUEST,  body = String),
    ),
    params(
        ("project_slug" = String, Path, description = "Project slug"),
        ("token" = String, Path, description = "Invitation token"),
    )
)]
pub async fn get_invitation(
    Path((project_slug, token)): Path<(String, String)>,
    Extension(pool): Extension<SqlitePool>,
) -> impl IntoResponse {
    info!("Fetching invitation with token: {} and project_slug: {}", token, project_slug);

    let invitation = match find_project_invitation_by_token(token, &pool).await {
        Ok(invitation) => invitation,
        Err(_) => return (StatusCode::NOT_FOUND, ()).into_response(),
    };

    let project = match find_project(ProjectId::new(invitation.project_id), &pool).await {
        Ok(project) => project,
        Err(_) => return (StatusCode::INTERNAL_SERVER_ERROR, ()).into_response(),
    };

    if project.slug != project_slug {
        return (StatusCode::BAD_REQUEST, "Project slug does not match invitation").into_response();
    }

    (StatusCode::OK, Json(ProjectInvitationDetails { invitation, project })).into_response()
}

#[utoipa::path(
    post,
    path = "/invitation/{token}/accept",
    params(
        ("project_id" = i64, Path, description = "Project ID"),
        ("token" = String, Path, description = "Invitation token")
    ),
    responses(
        (status = 200, body = ()),
        (status = INTERNAL_SERVER_ERROR, description = "Internal server error", body = ()),
        (status = BAD_REQUEST,  body = String),
    ),
)]
pub async fn accept_invitation(
    Path((_project_id, token)): Path<(i64, String)>,
    Extension(pool): Extension<SqlitePool>,
    auth_session: AuthSession,
) -> impl IntoResponse {
    info!("Accepting invitation with token: {}", token);

    let current_user_id = match auth_session.user().await {
        Some(user) => UserId::new(user.id),
        None => return (StatusCode::UNAUTHORIZED, "Unauthorized").into_response(),
    };

    match invitatations_service::accept_invitation(&pool, token, current_user_id).await {
        Ok(_) => (StatusCode::OK, ()).into_response(),
        Err(AcceptInvitationError::InvitationExpired) => (StatusCode::BAD_REQUEST, "Invitation has expired").into_response(),
        Err(AcceptInvitationError::DatabaseError) => (StatusCode::INTERNAL_SERVER_ERROR, "Internal server error").into_response(),
    }
}
