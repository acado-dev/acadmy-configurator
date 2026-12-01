# Event QR and registration
- [x] Add stable QR links, viewing, downloading, sharing and legacy generation in both admin panels.
- [x] Add the learner registration popup, account return flow, and event-specific admin registration details with sample records.
- [x] Verify event isolation, consent, QR download decoding and learner-to-admin readback; all 62 tests passed.
- [ ] Public links for newly created events and cross-device registration syncing require a shared data source and production accounts; the prototype uses browser-local records.

# Domain Management
- [x] Add Domain detail content-type tabs, requested columns, university filtering and isolated Technology reference samples; verify both panels.
- [x] Add seeded domain/sub-domain management in both panels with university scope, filters, counts and safe deletion.
- [x] Add reusable mapping to existing course, event, post, wall, scholarship and job create/edit forms; keep learner screens reference-only.
- [x] Test relationship/status rules and verify creation, mapping, counts, deletion guards and persistence in both panels; 19 tests passed.
- Blog/podcast mapping is pending existing editors: neither module currently has a creation/editing screen. No duplicate screens were added.

# City Life configuration
- [x] Add Cloud-scoped drafts, published snapshots and private media with backend admin authorization.
- [x] Add ten-section editor in both panels and internal learner screen, without changing Course Detail.
- [x] Verify ordering, published-only learner content, Cloud image access, university isolation, external links and unavailable weather; seven rules tests passed.
- [ ] Authenticated save/publish/upload flow verification — blocked: Cloud has no auth users or assigned admin roles; existing prototype logins cannot authorize Cloud writes. Sample draft remains unpublished. Weather and AI guidance intentionally show unavailable until services are connected.

# Contact Us and Newsletters
- [x] Add Super Admin contact query list, detail and contact actions.
- [x] Add newsletter creation, editing, preview and subscriber management with consent checks.
- [x] Integrate navigation and verify persistence and consent rules.
- [ ] Connect marketing email delivery — blocked: no marketing email service is connected, and existing admin sign-in is browser-local only.
- Website forms are reference-only; public submission integration is not included. Records currently persist in this browser, not across website visitors.

# Communities management
- [x] Add backend communities, categories, members and posts with university-scoped authorization.
- [x] Add admin listing, forms, details, membership management and moderation in both panels.
- [x] Add shared learner community access, active-category dropdown and inactive-community hiding; no existing learner Community screen was present to integrate or redesign.
- [x] Test status, category, count and university-boundary rules; verify demo login cannot bypass secure community access.
- [x] Replace community verification screens with an isolated, prepopulated prototype store; keep unused Cloud data protections unchanged.
- [x] Verify seeded listings, posts, organization scope, member addition, category/community creation and persistence; no verification gate or runtime errors.
# Course detail configuration
- [x] Simplify specified university/course fields, consolidate legacy outcomes into Learn/Apply/Grow, and add section-wide career media.
- [x] Test legacy preservation (six tests passed) and verify both admin editors save/readback, group uploads/removal and learner rendering without runtime errors.
- [x] Extend course model with study details, hero alt, overview blocks, quick facts, benefit cards, guide PDF, outcomes, skills, career paths, testimonials, info sections.
- [x] Shared detail editor in both Super Admin and University Admin course forms; seeded demo course (Research Fellowship in Business Innovation).
- [x] Learner course page renders configured content dynamically with "I am interested" unique-user tracking; interest count shown on admin course detail.
- [x] Verified in browser: learner sections render, interest dedupe works, admin form prefills and saves.

# Student Life configuration
- [x] Add university-linked prototype content and separate drafts/published snapshots with sample data.
- [x] Add shared eight-section editor and university navigation links for both admin panels.
- [x] Add preview and published-only internal learner page; verify save, publish, unpublish, ordering and university isolation. Seven publication-rule tests and both admin flows passed; narrow-screen layout checked.

# Course FAQs
- [x] Replace the course editor's Programme Information section (after Testimonials) with a FAQs editor and render FAQs on the learner course page.
- [x] Test FAQ rules (blank questions skipped, seed data, editor form data) and verify create/edit save plus learner-page rendering in the browser.
