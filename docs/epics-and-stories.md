# Epics and User Stories (Derived from FRs)

## Overview
This document derives epics and user stories from the Functional Requirements (FR-001 … FR-008) defined in `PRD.md`. Each epic aligns to one or more FRs and includes user stories with acceptance criteria suitable for backlog planning.

## Epic 1: Unified Service Dashboard (FR-001)
**Description:** Provide an authenticated dashboard that lists all active services with real-time status and key actions.
**Business Value:** Centralizes operational awareness and reduces time-to-action.

Stories:
- US-001 (View Services List)
  - As an authenticated user, I want to see all my active services so that I can monitor them in one place.
  - Acceptance:
    - Lists hosting, domains, and email services for the signed-in account.
    - Shows last-updated timestamps and current status for each service.
    - Page load (95th pct) ≤ 2s on production-like data.

- US-002 (Quick Actions from Dashboard)
  - As an authenticated user, I want top actions accessible within two clicks so that I can act quickly.
  - Acceptance:
    - File manager, database, and email actions accessible in ≤ 2 clicks from the dashboard.
    - Navigation paths verified by UI tests.

- US-003 (Performance & Usage)
  - As an authenticated user, I want to see key performance metrics so that I can assess health at a glance.
  - Acceptance:
    - Displays uptime, CPU/RAM (where relevant), and bandwidth usage.
    - Metrics update at least every 60s; timestamps shown.

## Epic 2: File Management (FR-002)
**Description:** Enable secure file upload, download, and management via the web UI.
**Business Value:** Reduces reliance on CLI/FTP and speeds common maintenance tasks.

Stories:
- US-004 (Upload/Download Files)
  - As a user, I want to upload and download website files so that I can manage content without CLI.
  - Acceptance:
    - Upload and download files up to 100MB.
    - Server-side validation of size and type with meaningful errors.

- US-005 (Rename/Delete Files)
  - As a user, I want to rename and delete files so that I can maintain my site structure.
  - Acceptance:
    - Rename collisions handled with confirmation or alternative name suggestion.
    - Delete operations require confirmation and show success/failure.

- US-006 (Audit Trail)
  - As an auditor, I want file actions logged so that I can track changes.
  - Acceptance:
    - Log stores user, action, path, timestamp; retrievable by admins.

## Epic 3: Website Deployment (FR-003)
**Description:** Guided deployment flow for new websites from templates.
**Business Value:** Accelerates onboarding and reduces support burden.

Stories:
- US-007 (Template Selection)
  - As a user, I want to select a site template so that deployment is fast and consistent.
  - Acceptance:
    - Gallery of supported templates with brief descriptions.
    - Selection stored in deployment config.

- US-008 (Guided Deployment Flow)
  - As a user, I want a ≤ 5-step deployment flow so that setup is simple.
  - Acceptance:
    - Steps: template → domain → plan → review → deploy.
    - Deployment progress visible; completes in ≤ 10 minutes for baseline plans.

## Epic 4: Email Account Management (FR-004)
**Description:** Create, list, and delete mailboxes for managed domains.
**Business Value:** Enables professional identity and reduces admin overhead.

Stories:
- US-009 (Create Mailbox)
  - As a user, I want to create email accounts so that my team can use custom addresses.
  - Acceptance:
    - Enforces password policy; validates domain ownership.

- US-010 (List & Delete Mailboxes)
  - As a user, I want to list and remove mailboxes so that I can maintain my domain.
  - Acceptance:
    - Lists addresses with quota usage.
    - Delete requires confirmation and updates within 1 minute.

## Epic 5: Domain & DNS Management (FR-005)
**Description:** Register/transfer domains and manage DNS records.
**Business Value:** Consolidates registrar operations and reduces context switching.

Stories:
- US-011 (Domain Search & Register)
  - As a user, I want to search and register domains so that I can establish my brand.
  - Acceptance:
    - Real-time availability feedback.
    - Registration result and WHOIS privacy option recorded.

- US-012 (Domain Transfer)
  - As a user, I want to transfer a domain so that all services are centralized.
  - Acceptance:
    - Transfer status tracked (pending/approved/failed) and displayed.

- US-013 (Manage DNS Records)
  - As a user, I want to add/edit/remove A, AAAA, CNAME, MX, TXT so that I can configure services.
  - Acceptance:
    - Changes propagate to provider; UI reflects updated records within expected latency.

## Epic 6: VPS Provisioning & Scaling (FR-006)
**Description:** Provision VPS with SSH key and scale resources.
**Business Value:** Provides control over environments without tickets.

Stories:
- US-014 (Provision VPS)
  - As a developer, I want to provision a VPS with an SSH key so that I can securely access it.
  - Acceptance:
    - Image selection (Ubuntu/CentOS/Debian); SSH key required.
    - Provision completes within 15 minutes.

- US-015 (Scale Resources)
  - As a developer, I want to scale CPU/RAM so that capacity matches demand.
  - Acceptance:
    - Scale up/down applies with minimal downtime.
    - Billing and dashboard reflect changes promptly.

## Epic 7: Cloud Auto-Scaling (FR-007)
**Description:** Configure thresholds for auto-scaling and ensure stability.
**Business Value:** Improves reliability and cost-efficiency under variable load.

Stories:
- US-016 (Configure Auto-Scaling)
  - As a user, I want to define CPU/memory thresholds so that my workloads scale automatically.
  - Acceptance:
    - Define min/max instances and thresholds.
    - Scaling events logged and visible.

- US-017 (Anti-Thrashing Controls)
  - As an operator, I want cool-down periods so that scaling is stable.
  - Acceptance:
    - Health checks and cool-down prevent rapid oscillations.

## Epic 8: Support Ticketing (FR-008)
**Description:** Submit, reply to, and close tickets with attachments and notifications.
**Business Value:** Improves customer support responsiveness and visibility.

Stories:
- US-018 (Create Ticket)
  - As a user, I want to open a support ticket with severity and attachments so that issues are triaged correctly.
  - Acceptance:
    - Category and severity required; attachments ≤ 10MB each.
    - Confirmation and ticket ID shown.

- US-019 (Reply & Close Ticket)
  - As a user, I want to reply to and close tickets so that I can complete interactions.
  - Acceptance:
    - Email notifications are sent on responses.
    - SLA timer visible based on severity; closure requires confirmation.

---

## FR ↔ Epic ↔ Stories Mapping
| FR  | Epic                                    | Story IDs         |
|-----|-----------------------------------------|-------------------|
| 001 | Unified Service Dashboard               | US-001, US-002, US-003 |
| 002 | File Management                         | US-004, US-005, US-006 |
| 003 | Website Deployment                      | US-007, US-008    |
| 004 | Email Account Management                | US-009, US-010    |
| 005 | Domain & DNS Management                 | US-011, US-012, US-013 |
| 006 | VPS Provisioning & Scaling              | US-014, US-015    |
| 007 | Cloud Auto-Scaling                      | US-016, US-017    |
| 008 | Support Ticketing                       | US-018, US-019    |

## Notes
- Stories inherit Non-Functional Requirements from Section 6 of the PRD (performance, security, accessibility, etc.).
- Additional stories can be elaborated per epic during sprint planning for edge cases and operational tasks (observability, backup/restore drills, etc.).

