use axum::{Extension, Json, extract::Path, http::StatusCode, response::IntoResponse};
use sqlx::SqlitePool;
use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    auth::auth_backend::AuthSession,
    my_person::repo::{MyInitialData, find_initial_data_for_user},
    shared::entities::{ProjectId, UserId},
};

pub mod events;
pub mod repo;

pub fn router() -> OpenApiRouter {
    OpenApiRouter::new().routes(routes!(get_my_state))
}

#[utoipa::path(
    get,
    path = "/",
    params(
        ("project_id" = i64, Path, description = "Project ID")
    ),
    responses(
        (status = 200, description = "Project found successfully", body = MyInitialData),
        (status = NOT_FOUND, description = "Project was not found", body = ()),
        (status = INTERNAL_SERVER_ERROR, description = "Internal server error", body = ()),
    ),
)]
async fn get_my_state(Extension(pool): Extension<SqlitePool>, auth_session: AuthSession, Path(project_id): Path<i64>) -> impl IntoResponse {
    match auth_session.user().await {
        Some(user) => {
            let result = find_initial_data_for_user(ProjectId::new(project_id), UserId::new(user.id), &pool).await;

            match result {
                Ok(initial_data) => (StatusCode::OK, Json(initial_data)).into_response(),
                Err(err) => {
                    tracing::error!("Error fetching initial data: {:?}", err);
                    (StatusCode::INTERNAL_SERVER_ERROR, ()).into_response()
                }
            }
        }
        None => (StatusCode::UNAUTHORIZED, ()).into_response(),
    }
}
