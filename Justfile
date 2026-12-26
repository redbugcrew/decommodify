setup:
    npm install && cd frontend && npm install
    cd backend && cargo sqlx migrate run

dev:
    mprocs

release:
    npm run release

db-schema table="":
    sqlite3 backend/data/dev/decommodify.sqlite ".schema {{ table }}" | sed '/CREATE TABLE _sqlx_migrations/,/^);$/d; /CREATE TABLE sqlite_sequence/d'

db-test-init:
    mkdir -p backend/data/test
    cd backend && DATABASE_URL="sqlite://data/test/test_decommodify.sqlite?mode=rwc" cargo sqlx database reset -y

db-dev-init:
    mkdir -p backend/data/dev
    cd backend && DATABASE_URL="sqlite://data/dev/decommodify.sqlite?mode=rwc" cargo sqlx database reset

test:
    cd backend && cargo test

format:
    cd frontend && npm run format:write
    cd backend && cargo fmt

prepare-queries:
    cd backend && cargo sqlx prepare

prepare: format prepare-queries

gen-api:
    cd frontend && npm run swagger
    cd frontend && npm run format:write

docker-build:
    docker build -t decommodify .

docker-run: docker-build
    docker run --rm -p 8200:8200 decommodify
