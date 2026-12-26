use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;
use utoipa::ToSchema;

use crate::shared::entities::{Person, ProjectId, UserId};

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub struct MyInitialData {
    pub person_id: i64,
}

pub async fn find_initial_data_for_user(project_id: ProjectId, user_id: UserId, pool: &SqlitePool) -> Result<MyInitialData, sqlx::Error> {
    let person = find_person_for_user(project_id, user_id, pool).await?;

    Ok(MyInitialData {
        person_id: person.typed_id().id,
    })
}

pub async fn find_person_for_user(project_id: ProjectId, user_id: UserId, pool: &SqlitePool) -> Result<Person, sqlx::Error> {
    sqlx::query_as!(
        Person,
        "SELECT id, project_id, display_name, about, avatar_id
        FROM people
        WHERE user_id = ? AND project_id = ?",
        user_id.id,
        project_id.id
    )
    .fetch_one(pool)
    .await
}
