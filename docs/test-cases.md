# Test Cases (Derived from Epics and Stories)

Note: All tests inherit NFR gates from PRD Section 6 (performance, security, accessibility). IDs align to stories in `docs/epics-and-stories.md`.

## Epic 1: Unified Service Dashboard
- TC-001 (US-001 View Services List)
  - Steps: Sign in → Open dashboard
  - Expect: Services list contains hosting/domains/email for account; each item shows status and last-updated.

- TC-002 (US-002 Quick Actions ≤ 2 clicks)
  - Steps: From dashboard, navigate to file manager/database/email
  - Expect: Each path requires ≤ 2 clicks; navigation verified in UI tests.

- TC-003 (US-003 Metrics & Refresh)
  - Steps: Observe metrics; wait ≥60s; refresh
  - Expect: Uptime/CPU/RAM/bandwidth visible; timestamps updated.

## Epic 2: File Management
- TC-004 (US-004 Upload ≤100MB)
  - Steps: Upload 50MB file; then 110MB file
  - Expect: 50MB succeeds; 110MB rejected with message.

- TC-005 (US-004 Download)
  - Steps: Download uploaded file
  - Expect: File contents match; checksum equals source.

- TC-006 (US-005 Rename Collision)
  - Steps: Rename file to name that exists
  - Expect: Confirmation or alt-name suggestion shown; operation succeeds without data loss.

- TC-007 (US-005 Delete Confirm)
  - Steps: Delete file
  - Expect: Confirmation required; file removed; listing updated.

- TC-008 (US-006 Audit Log)
  - Steps: Perform upload/rename/delete; fetch audit log
  - Expect: User, action, path, timestamp recorded for each action.

## Epic 3: Website Deployment
- TC-009 (US-007 Template Selection)
  - Steps: Open deploy flow; choose template
  - Expect: Template metadata displayed; selection persisted to review step.

- TC-010 (US-008 ≤5-Step Flow & ≤10m Deploy)
  - Steps: template → domain → plan → review → deploy; monitor progress
  - Expect: Exactly 5 steps; baseline plan deploy completes ≤10 minutes; progress visible.

## Epic 4: Email Account Management
- TC-011 (US-009 Create Mailbox Policy)
  - Steps: Create mailbox with weak vs strong password
  - Expect: Weak rejected with policy message; strong accepted.

- TC-012 (US-010 List & Delete Mailbox)
  - Steps: List mailboxes; delete one
  - Expect: Quota shown; delete confirmed; list updates ≤1 minute.

## Epic 5: Domain & DNS Management
- TC-013 (US-011 Search & Register)
  - Steps: Search available domain; register with privacy on/off
  - Expect: Availability feedback; registration succeeds; privacy flag stored.

- TC-014 (US-012 Transfer Status Tracking)
  - Steps: Start transfer; poll status
  - Expect: Status shows pending → approved/failed with reason.

- TC-015 (US-013 DNS CRUD)
  - Steps: Add A, AAAA, CNAME, MX, TXT; edit; delete
  - Expect: Provider updates; UI reflects changes within expected latency window.

## Epic 6: VPS Provisioning & Scaling
- TC-016 (US-014 Provision with SSH Key)
  - Steps: Provide SSH key; select Ubuntu; provision
  - Expect: Complete ≤15 minutes; SSH reachable; fingerprint matches.

- TC-017 (US-015 Scale CPU/RAM)
  - Steps: Scale up then down within plan limits
  - Expect: Minimal downtime; billing and dashboard update promptly.

## Epic 7: Cloud Auto-Scaling
- TC-018 (US-016 Configure Thresholds)
  - Steps: Set min/max and CPU% thresholds; generate load
  - Expect: Instances scale within policy; events logged and visible.

- TC-019 (US-017 Cool-Down / Anti-Thrashing)
  - Steps: Oscillating load around threshold
  - Expect: Cool-down prevents rapid oscillation; health checks gate decisions.

## Epic 8: Support Ticketing
- TC-020 (US-018 Create Ticket + Attachments)
  - Steps: Create ticket with severity and two 9MB files; try 12MB file
  - Expect: ≤10MB accepted; 12MB rejected; ticket ID returned.

- TC-021 (US-019 Reply & Close with Notifications)
  - Steps: Reply as user and agent; close ticket
  - Expect: Email notifications sent on responses; SLA timer displayed; closure requires confirmation.

---

## Coverage Matrix (Stories → Test Cases)
| Story  | Test Cases   |
|--------|---------------|
| US-001 | TC-001        |
| US-002 | TC-002        |
| US-003 | TC-003        |
| US-004 | TC-004, TC-005|
| US-005 | TC-006, TC-007|
| US-006 | TC-008        |
| US-007 | TC-009        |
| US-008 | TC-010        |
| US-009 | TC-011        |
| US-010 | TC-012        |
| US-011 | TC-013        |
| US-012 | TC-014        |
| US-013 | TC-015        |
| US-014 | TC-016        |
| US-015 | TC-017        |
| US-016 | TC-018        |
| US-017 | TC-019        |
| US-018 | TC-020        |
| US-019 | TC-021        |

