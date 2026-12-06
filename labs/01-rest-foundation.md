# Lab 01: REST foundation

- **Phase:** 1
- **Date:** 2026-12-06
- **Time:** Not recorded
- **Links:** —

## Problem

The Project Service database schema must be current before the API can serve requests.

## Built

The API applies pending Entity Framework Core migrations during startup. The Compose configuration waits for SQL Server's health check before starting the API.

## Experiment

Started the stack and confirmed SQL Server became healthy before the API started. Stopped `sqlserver` with `docker compose stop sqlserver`: Docker reported the container as exited, not unhealthy, because health checks stop with the container. The API's `/health` endpoint still returned 200, while a database-backed projects request returned 500 Problem Details. After starting SQL Server and waiting for it to become healthy, the projects request succeeded again.

## When to use

This keeps a small, single-instance development deployment easy to start without a separate migration step.

## Trade-off

API startup now depends on database availability, and the API's database credentials need permission to change the schema. Multiple API replicas starting together can contend while applying migrations. For production or scaled deployments, use a dedicated migration job before rolling out API instances.

## Decision

Keep startup migrations for this single-instance learning environment. Revisit the approach before introducing multiple API replicas or production deployment.
