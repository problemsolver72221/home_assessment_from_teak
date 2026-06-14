# Teak Blog

A full-stack blog application built for the Teak Senior Software Engineer technical assessment.

**Stack:** Django 5 + Django Ninja · React 19 + TypeScript + Vite · SQLite (dev)

---

## Running locally

### Prerequisites

- Python 3.11+
- Node.js 18+

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

API + interactive docs: **http://localhost:8000/api/docs**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: **http://localhost:5173**

### Tests

```bash
cd backend
pytest
```

---

## Design decisions

### Django Ninja over Django REST Framework

Ninja's schema-first approach with Pydantic fits this domain well — the API contract is the primary interface and the Pydantic schemas serve as both validation and documentation. The automatic OpenAPI docs at `/api/docs` made manual testing faster during development. DRF would have been equally valid; the choice came down to preferring explicit type annotations over serializer classes for a project of this size.

### Manual JWT over SimpleJWT

I kept the auth implementation in one file (`config/auth.py`) so the token lifecycle is explicit — creation, expiry, and decoding are all visible without tracing through a third-party library. The tradeoff is that I own the security surface. For a production service I'd use a maintained library and add token revocation (a denylist or short-lived tokens with a fast refresh cycle).

### UUID primary keys on Post

Sequential integer IDs expose post volume and make enumeration trivial. UUIDs add a small write overhead but are a better default for content that's publicly addressable by ID.

### Slug generation in the model

The `_generate_slug()` method lives on the model, not in the API layer. This means any code path that creates a post — the API, the admin, tests, management commands — always gets a valid unique slug. The counter suffix approach (`title`, `title-1`, `title-2`) is simple and consistent with how most blogging platforms handle collisions.

### Caching

`GET /posts/{slug}` is cached at a 5-minute TTL. This endpoint is the most read-heavy and the most predictable to invalidate — a slug maps to exactly one post, so the cache key is precise. List endpoints are intentionally not cached: the combination of search, tag filter, and page makes invalidation impractical without a more sophisticated cache strategy.

**Current backend:** Django's `LocMemCache` — works for a single dev process but resets on restart and doesn't share state across workers. Production would use Redis and a shorter TTL on high-traffic posts.

### Frontend structure

React Context for auth state, a `usePosts` hook for paginated list fetching, and three shared UI components (`Pagination`, `SkeletonList`, `PostCard`). No external state library — the data model is simple enough that additional indirection would add more complexity than it removes.

---

## Background tasks

Publishing a post is a natural trigger for work that shouldn't block the HTTP response: notifying the author, triggering webhooks, queuing a search index update.

The current implementation (`blog/tasks.py`) fires a daemon thread so the response returns immediately. The thread logs the event; in production the same interface would call a Celery task.

**Why not Celery here:** Celery requires a running broker (Redis or RabbitMQ). For a self-contained local setup that works with `pip install` + `manage.py runserver`, threading is the zero-dependency path. The interface is isolated — `notify_post_published(post_id, title, author)` — so swapping the implementation to a Celery task is a one-file change.

**Production approach:**
- Celery + Redis broker
- `autoretry_for=(Exception,)` with exponential backoff and `max_retries=3`
- Dead-letter queue for tasks that exhaust retries
- Monitoring via Flower (dev) or Datadog task metrics (prod)

**When it fires:** when a post is created with `status=published`, or when a draft is transitioned to published via an update.

---

## Assumptions

- Every registered user is a potential author — there's no reader-only role
- Tags are created implicitly when first used; there's no separate tag management UI
- A post has a single author; co-authorship is out of scope
- Slugs are generated and deduplicated automatically — authors don't set them directly
- Excerpt auto-populates from the first 300 characters of content if left blank

---

## How I used AI tools

I used AI coding tools (Codex / Claude Code) throughout this exercise.

**What AI generated:** The initial scaffolding — Django app structure, model definitions, API endpoints, React component shells, and the axios client interceptor. The overall architecture and tech stack choices were mine; AI handled the boilerplate of translating those decisions into code.

**What I wrote or directed directly:** The caching strategy and where to apply it, the slug collision logic, the decision to use `_post_qs()` as a shared queryset rather than repeating `select_related`/`prefetch_related`, the background task pattern and where to trigger it, and the structure of this README.

**Where I overrode or corrected AI output:** The initial frontend used a `failedQueue` pattern for concurrent 401 token refresh — technically correct but unnecessarily complex for this scope; I replaced it with a simpler single-retry. AI also generated a `_now()` helper in `auth.py` that extracted a one-liner with no real benefit; removed in favour of a local `now` variable per function. Tests initially covered every model-level detail (including `published_at is None for draft`); I trimmed to the cases that actually guard against regression.

**In summary:** AI accelerated the mechanical parts of the work. The design decisions, tradeoffs, and code review pass were mine.

---

## One thing I'd do differently

Replace `LocMemCache` with Redis from the start. It unlocks proper cache sharing across workers, and since Celery also uses Redis as its broker, it collapses two infrastructure dependencies into one. Starting with it would have made the background task story cleaner rather than a documented "swap this out later."
