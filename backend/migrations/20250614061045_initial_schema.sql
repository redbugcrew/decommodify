CREATE TABLE IF NOT EXISTS "links" (
    "id" INTEGER NOT NULL,
    "link_type" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "label" TEXT,
    "owner_id" INTEGER NOT NULL,
    "owner_type" TEXT NOT NULL,
    PRIMARY KEY("id" AUTOINCREMENT)
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    hashed_password TEXT,
    password_reset_token TEXT,
    password_reset_token_issued_at INTEGER,
    calendar_token TEXT NULL,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    can_create_projects BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS "projects" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "description" TEXT,
    slug TEXT NOT NULL DEFAULT '',
    PRIMARY KEY("id" AUTOINCREMENT)
);

CREATE UNIQUE INDEX "projects_slug_unique" ON "projects" (slug);

CREATE TABLE IF NOT EXISTS "people" (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "display_name" TEXT NOT NULL DEFAULT '',
    about TEXT,
    avatar_id INTEGER,
    user_id INTEGER,
    project_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (project_id) REFERENCES "projects" (id)
);

CREATE UNIQUE INDEX "people_user_unique_per_project" ON people (project_id, user_id);

CREATE TABLE IF NOT EXISTS project_invitations (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    invitee_email TEXT NOT NULL,
    invitee_name TEXT NOT NULL,
    message TEXT,
    invitation_token TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT "project_invitations_unique" UNIQUE("project_id","invitee_email")
);
