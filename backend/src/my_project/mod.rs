use axum::{Extension, Json, extract::Path, http::StatusCode, response::IntoResponse};
use sqlx::SqlitePool;
use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    auth::auth_backend::AuthSession,
    my_project::{
        events::ProjectEvent,
        repo::{InitialData, find_initial_data_for_project},
    },
    people::repo::find_person_by_user_id,
    realtime::RealtimeState,
    shared::{
        api_helpers::db_error,
        entities::{Project, ProjectId, UserId},
        events::AppEvent,
    },
};

pub mod events;
pub mod repo;

pub fn router() -> OpenApiRouter {
    OpenApiRouter::new()
        .routes(routes!(get_project_state))
        .routes(routes!(update_project))
}

#[utoipa::path(
    get,
    path = "/state",
    responses(
        (status = 200, description = "Project found successfully", body = InitialData),
        (status = NOT_FOUND, description = "Project was not found", body = ()),
        (status = INTERNAL_SERVER_ERROR, description = "Internal server error", body = ()),
    ),
    params(
        ("project_id" = i64, Path, description = "Project ID")
    )
)]
async fn get_project_state(
    auth_session: AuthSession,
    Path(project_id): Path<i64>,
    Extension(pool): Extension<SqlitePool>,
) -> impl IntoResponse {
    let user_id = match auth_session.user().await {
        Some(user) => UserId::new(user.id),
        None => {
            tracing::error!("Unauthorized access to get_project_state with no user");
            return (StatusCode::UNAUTHORIZED, ()).into_response();
        }
    };

    let project_id = ProjectId::new(project_id);

    let project = match repo::find_project_with_links(project_id, &pool).await {
        Ok(project) => project,
        Err(e) => return db_error(e, "Failed to find project with links"),
    };

    // Verify the user has access to this project
    match find_person_by_user_id(user_id.clone(), project.typed_id(), &pool).await {
        Ok(Some(_person)) => {}
        Ok(None) => return (StatusCode::NOT_FOUND, ()).into_response(),
        Err(e) => return db_error(e, "Failed to find person by user ID"),
    };

    let initial_data = match find_initial_data_for_project(project, &pool).await {
        Ok(data) => data,
        Err(e) => return db_error(e, "Failed to find initial data for project"),
    };

    (StatusCode::OK, Json(initial_data)).into_response()
}

#[utoipa::path(put, path = "/",
    request_body(content = Project, content_type = "application/json"),
    responses(
        (status = 200, body = Vec<AppEvent>),
        (status = INTERNAL_SERVER_ERROR, description = "Internal server error", body = ()),
    ),
    params(
        ("project_id" = i64, Path, description = "Project ID")
    )
)]
pub async fn update_project(
    auth_session: AuthSession,
    Path(project_id): Path<i64>,
    Extension(pool): Extension<SqlitePool>,
    Extension(realtime_state): Extension<RealtimeState>,
    Json(input): Json<Project>,
) -> impl IntoResponse {
    let project_id = ProjectId::new(project_id);

    tracing::info!("Updating project: {:?}", input);

    match repo::update_project_with_links(input, project_id, &pool).await {
        Ok(response) => {
            let event = AppEvent::ProjectEvent(ProjectEvent::ProjectUpdated(response));
            realtime_state.broadcast_app_event(Some(auth_session), event.clone()).await;
            (StatusCode::OK, Json(vec![event])).into_response()
        }
        Err(e) => db_error(e, "Failed to update project with links"),
    }
}
