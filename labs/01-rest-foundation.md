# Lab 01: REST foundation

- **Phase:** 1
- **Date:** 2026-11-30
- **Time:** Not recorded
- **Links:** —

## Problem

The Project Service database schema must be current before the API can serve requests.

## Built

The API applies pending Entity Framework Core migrations during startup. The Compose configuration waits for SQL Server's health check before starting the API.

## Experiment

The API builds with startup migration enabled; Compose configuration validates the SQL Server readiness dependency.

## When to use

This keeps a small, single-instance development deployment easy to start without a separate migration step.

## Trade-off

API startup now depends on database availability, and the API's database credentials need permission to change the schema. Multiple API replicas starting together can contend while applying migrations. For production or scaled deployments, use a dedicated migration job before rolling out API instances.

## Decision

Keep startup migrations for this single-instance learning environment. Revisit the approach before introducing multiple API replicas or production deployment.
