use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;
use utoipa::ToSchema;

use crate::{
    people::repo::find_all_people,
    shared::{
        entities::{Person, Project, ProjectId, UserId},
        links_repo::{find_all_links_for_owner, update_links_for_owner},
    },
};

#[derive(Serialize, Deserialize, ToSchema, Clone, Debug)]
pub struct InitialData {
    pub project: Project,
    pub people: Vec<Person>,
}

pub async fn find_project(project_id: ProjectId, pool: &SqlitePool) -> Result<Project, sqlx::Error> {
    sqlx::query!("SELECT id, name, description, slug FROM projects WHERE id = ?", project_id.id)
        .fetch_one(pool)
        .await
        .map(|row| Project {
            id: row.id,
            name: row.name,
            description: row.description,
            links: vec![],
            slug: row.slug,
        })
}

pub async fn find_project_by_slug(project_slug: String, pool: &SqlitePool) -> Result<Project, sqlx::Error> {
    sqlx::query!("SELECT id, name, description, slug FROM projects WHERE slug = ?", project_slug)
        .fetch_one(pool)
        .await
        .map(|row| Project {
            id: row.id,
            name: row.name,
            description: row.description,
            links: vec![],
            slug: row.slug,
        })
}

pub async fn find_project_with_links(project_id: ProjectId, pool: &SqlitePool) -> Result<Project, sqlx::Error> {
    let project = find_project(project_id.clone(), pool).await?;
    let links = find_all_links_for_owner(project_id.id, "projects".to_string(), pool).await?;

    Ok(Project { links, ..project })
}

pub async fn find_projects_for_user(user_id: UserId, pool: &SqlitePool) -> Result<Vec<Project>, sqlx::Error> {
    sqlx::query!(
        "SELECT p.id as id, name, description, slug
        FROM projects p
        JOIN people pe ON pe.project_id = p.id
        WHERE pe.user_id = ?",
        user_id.id
    )
    .fetch_all(pool)
    .await
    .map(|rows| {
        rows.into_iter()
            .map(|row| Project {
                id: row.id,
                name: row.name,
                description: row.description,
                links: vec![],
                slug: row.slug,
            })
            .collect::<Vec<Project>>()
    })
}

pub async fn find_initial_data_for_project(project: Project, pool: &SqlitePool) -> Result<InitialData, sqlx::Error> {
    let people = find_all_people(project.typed_id(), pool).await.map_err(|e| {
        tracing::info!("find_all_people: {:?}", e);
        e
    })?;

    Ok(InitialData { project, people })
}

pub async fn update_project(input: Project, project_id: ProjectId, pool: &SqlitePool) -> Result<Project, sqlx::Error> {
    sqlx::query!(
        "UPDATE projects
         SET name = ?, description = ?, slug = ?
         WHERE id = ?",
        input.name,
        input.description,
        input.slug,
        project_id.id,
    )
    .execute(pool)
    .await?;

    Ok(input)
}

pub async fn update_project_with_links(input: Project, project_id: ProjectId, pool: &SqlitePool) -> Result<Project, sqlx::Error> {
    let project = update_project(input, project_id, pool).await?;
    let links = update_links_for_owner(project.id, "projects".to_string(), Some(project.links), pool).await?;

    Ok(Project {
        links: links.unwrap_or_default(),
        ..project
    })
}
