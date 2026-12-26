use sqlx::{Executor, SqlitePool};

use crate::{
    repo_utilities::InsertRecordError,
    shared::entities::{Person, PersonId, ProjectId, UserId},
};

pub async fn create_person<'e, 'c: 'e, E>(
    project_id: ProjectId,
    user_id: UserId,
    display_name: String,
    pool: E,
) -> Result<Person, InsertRecordError>
where
    E: Executor<'c, Database = sqlx::Sqlite>,
{
    let result = sqlx::query_as!(
        Person,
        "
        INSERT INTO people (project_id, display_name, user_id)
        VALUES (?, ?, ?)
        RETURNING id AS \"id!\", project_id, display_name, about, avatar_id",
        project_id.id,
        display_name,
        user_id.id,
    )
    .fetch_one(pool)
    .await?;

    Ok(result)
}

pub async fn update_person(project_id: ProjectId, input: Person, pool: &SqlitePool) -> Result<Person, sqlx::Error> {
    sqlx::query_as!(
        Person,
        "
        UPDATE people
        SET display_name = ?, about = ?, avatar_id = ?
        WHERE id = ? AND project_id = ?",
        input.display_name,
        input.about,
        input.avatar_id,
        input.id,
        project_id.id,
    )
    .execute(pool)
    .await?;

    find_person_by_id(input.typed_id(), pool).await
}

pub async fn find_person_by_id(person_id: PersonId, pool: &SqlitePool) -> Result<Person, sqlx::Error> {
    sqlx::query_as!(
        Person,
        "
        SELECT id, project_id, display_name, about, avatar_id
        FROM people
        WHERE
            id = ?",
        person_id.id,
    )
    .fetch_one(pool)
    .await
}

pub async fn find_person_by_user_id(user_id: UserId, project_id: ProjectId, pool: &SqlitePool) -> Result<Option<Person>, sqlx::Error> {
    sqlx::query_as!(
        Person,
        "
        SELECT id, project_id, display_name, about, avatar_id
        FROM people
        WHERE
            user_id = ? AND
            project_id = ?",
        user_id.id,
        project_id.id
    )
    .fetch_optional(pool)
    .await
}

pub async fn find_all_people(project_id: ProjectId, pool: &SqlitePool) -> Result<Vec<Person>, sqlx::Error> {
    sqlx::query_as!(
        Person,
        "
        SELECT id, project_id, display_name, about, avatar_id
        FROM people
        WHERE project_id = ?",
        project_id.id
    )
    .fetch_all(pool)
    .await
}
