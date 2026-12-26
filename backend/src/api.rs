use utoipa_axum::router::OpenApiRouter;

pub fn private_api_router() -> OpenApiRouter {
    OpenApiRouter::new()
        .nest("/projects/{project_id}", private_project_api_router())
        .nest("/my_user", crate::my_user::router())
        .nest("/dev", crate::dev::router())
        .nest("/projects", crate::projects::router())
}

pub fn private_project_api_router() -> OpenApiRouter {
    OpenApiRouter::new()
        .nest("/my_project", crate::my_project::router())
        .nest("/people", crate::people::router())
        .nest("/invitations", crate::invitations::router())
        .nest("/my_person", crate::my_person::router())
}

pub fn public_api_router() -> OpenApiRouter {
    OpenApiRouter::new()
        .nest("/public", crate::public::router())
        .nest("/public/projects/{project_slug}", crate::public::project_router())
}
