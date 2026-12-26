use crate::{
    people::repo::create_person,
    repo_utilities::InsertRecordError,
    shared::entities::{Project, UserId},
};
use serde::Serialize;
use sqlx::{Executor, SqlitePool};
use utoipa::ToSchema;

#[derive(Serialize, ToSchema, Debug)]
pub enum CreateProjectError {
    SlugAlreadyTaken,
    RecordAlreadyExists,
    DatabaseError,
}

impl From<sqlx::Error> for CreateProjectError {
    fn from(_: sqlx::Error) -> Self {
        CreateProjectError::DatabaseError
    }
}

impl From<InsertRecordError> for CreateProjectError {
    fn from(e: InsertRecordError) -> Self {
        match e {
            InsertRecordError::RecordAlreadyExists => CreateProjectError::RecordAlreadyExists,
            _ => CreateProjectError::DatabaseError,
        }
    }
}

pub async fn create_project_and_dependent_records(
    project: Project,
    user_id: UserId,
    person_name: String,
    pool: &SqlitePool,
) -> Result<Project, CreateProjectError> {
    let mut transaction = pool.begin().await?;

    let project = create_project(project, &mut *transaction).await.map_err(|e| {
        tracing::info!("create_project: {:?}", e);
        e
    })?;

    create_person(project.typed_id(), user_id, person_name, &mut *transaction)
        .await
        .map_err(|e| {
            tracing::info!("create_person: {:?}", e);
            e
        })?;

    transaction.commit().await?;

    Ok(project)
}

pub async fn create_project<'e, 'c: 'e, E>(project: Project, pool: E) -> Result<Project, CreateProjectError>
where
    E: Executor<'c, Database = sqlx::Sqlite>,
{
    let result = sqlx::query!(
        "INSERT INTO projects (name, description, slug)
        VALUES (?, ?, ?)",
        project.name,
        project.description,
        project.slug
    )
    .execute(pool)
    .await
    .map_err(|e| {
        if let sqlx::Error::Database(db_err) = &e
            && db_err.message().contains("UNIQUE constraint failed: projects.slug")
        {
            return CreateProjectError::SlugAlreadyTaken;
        }
        CreateProjectError::DatabaseError
    })?;

    Ok(Project {
        id: result.last_insert_rowid(),
        ..project
    })
}
