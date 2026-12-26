use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

#[allow(clippy::enum_variant_names)]
#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub enum AppEvent {
    MeEvent(crate::my_person::events::MeEvent),
    ProjectEvent(crate::my_project::events::ProjectEvent),
    PeopleEvent(crate::people::events::PeopleEvent),
}

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub struct AuthoredAppEvent {
    pub author_id: Option<i64>,
    pub event: AppEvent,
}
