# SupportSpark Documentation Guide

This repository uses the DevSpark layout, which keeps lasting knowledge, temporary work and history apart.

## Where Documents Belong

| Path | What belongs here |
| --- | --- |
| `.knowledge/governance/` | The constitution and current decisions |
| `.knowledge/architecture/` | Architecture, data model, API surface, site map and development patterns |
| `.knowledge/entities/` | Evidence-backed records of each subsystem |
| `.knowledge/guides/` | Product overview, deployment guide, repository story and this guide |
| `.devspark.work/specs/` | Active feature specs, plans and tasks |
| `.devspark.work/audit/` | Audit reports |
| `.devspark.work/copilot/` | Session notes and other temporary AI output |
| `.devspark.work/commands/` | Team overrides of DevSpark commands |
| `.devspark.work/scripts/` | Team overrides of DevSpark scripts |
| `.devspark/` | DevSpark framework files. Upgrades replace them, so do not edit them. |
| `.archive/` | Finished work. Do not read from here during normal work. |

## Current Documents

- [Constitution](../governance/constitution.md): project rules and quality gates
- [Product overview](product-overview.md): purpose, roles and main journeys
- [Site map](../architecture/site-map.md): routes and page ownership
- [API surface](../architecture/api-surface.md): HTTP endpoints and contract coverage
- [Data model](../architecture/data-model.md): shared entities and file storage
- [Architecture](../architecture/architecture.md): system design
- [Development patterns](../architecture/development-patterns.md): implementation conventions
- [IIS deployment](deployment-iis.md): deployment steps

## Working Rules

1. When lasting behavior changes, update `.knowledge/` in the same change.
2. Keep feature planning in `.devspark.work/specs/<feature-id>/`.
3. Record each decision in `.knowledge/governance/decisions/`, named by topic.
4. Do not link from `.knowledge/` to `.devspark.work/` or `.archive/`.
5. Keep the README short and link to these documents for detail.
