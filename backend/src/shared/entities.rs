use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

#[derive(Clone, Debug, PartialEq)]
pub struct ProjectId {
    pub id: i64,
}

impl ProjectId {
    pub fn new(id: i64) -> Self {
        ProjectId { id }
    }
}

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone, Default)]
pub struct Project {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
    pub links: Vec<Link>,
    pub slug: String,
}

impl Project {
    pub fn typed_id(&self) -> ProjectId {
        ProjectId { id: self.id }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct UserId {
    pub id: i64,
}

impl UserId {
    pub fn new(id: i64) -> Self {
        UserId { id }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct PersonId {
    pub id: i64,
}

impl PersonId {
    pub fn new(id: i64) -> Self {
        PersonId { id }
    }
}

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub struct Person {
    pub id: i64,
    pub project_id: i64,
    pub display_name: String,
    pub about: Option<String>,
    pub avatar_id: Option<i64>,
}

impl Person {
    pub fn typed_id(&self) -> PersonId {
        PersonId::new(self.id)
    }
}

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone, sqlx::FromRow)]
pub struct ProjectInvitation {
    pub id: i64,
    pub project_id: i64,
    pub invitee_email: String,
    pub invitee_name: String,
    pub message: Option<String>,
    pub invitation_token: String,
    pub created_at: String,
    pub sent_at: Option<String>,
    pub expires_at: String,
}

impl ProjectInvitation {
    pub fn has_expired(&self, now: chrono::DateTime<chrono::Utc>) -> bool {
        chrono::DateTime::parse_from_rfc3339(&self.expires_at)
            .map(|expires_at| expires_at.with_timezone(&chrono::Utc) <= now)
            .unwrap_or(false)
    }
}

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub struct Link {
    pub link_type: String,
    pub url: String,
    pub label: Option<String>,
}
