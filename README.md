# Teak Blog

Blog platform built for the Teak Senior Software Engineer technical assessment.

Stack: Django 5 + Django Ninja, React 19 + TypeScript + Vite, SQLite for local dev.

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

API + interactive docs: http://localhost:8000/api/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

### Tests

```bash
cd backend
pytest
```

---

## Design decisions

### Django Ninja over Django REST Framework

I picked Ninja because I wanted the API contract to be the first thing anyone reads. Writing a Pydantic schema gives us validation, serialization, and OpenAPI docs automatically. With DRF we end up reading serializer logic to understand what the API actually accepts. DRF would've worked fine, it just requires more boilerplate to get to the same place.

### Manual JWT over SimpleJWT

Everything is in `config/auth.py`: create a token, decode it, validate the type and user in the auth class. I can read the whole thing in one file without jumping into library internals. The downside is I'm responsible for the security surface. For a real production service I'd use a maintained library and add token revocation.

### UUID primary keys on Post

Integer IDs let anyone estimate how many posts exist and enumerate them sequentially. UUIDs are slower to index but a better default when IDs appear in public URLs.

### Slug generation in the model

Slug generation is in the model's `save()` method, not the API layer. That way it doesn't matter how a post gets created (API, admin, management command, test), we always get a valid unique slug. Collisions get a counter suffix: `my-post`, `my-post-1`, `my-post-2`.

### Caching

`GET /posts/{slug}` is cached for 5 minutes. It's the most-read endpoint and easy to invalidate: one slug maps to one key, so when a post is updated or deleted that key gets cleared immediately.

List endpoints aren't cached. Search plus tag plus page creates too many possible keys to invalidate reliably without something like cache tags, which `LocMemCache` doesn't support.

Current setup uses Django's `LocMemCache`. It works for a single dev process but resets on restart and doesn't share state across workers. Production would need Redis.

### Frontend structure

Auth state lives in a React Context. Paginated list fetching is in a `usePosts` hook shared between the home page and dashboard. Three reusable components handle the repeated UI: `PostCard`, `Pagination`, `SkeletonList`. No Redux or Zustand, the data model doesn't need it.

---

## Performance

`GET /posts` is hit on every anonymous page load so it needs to stay fast.

Every post query goes through `_post_qs()`, which does `select_related("author")` and `prefetch_related("tags")`. Without those, a 20-post page runs 41 queries (one per author, one per tag set). With them it's always 3.

There's a composite index on `(status, published_at)` in migration `0002`. The list query filters by status and sorts by published_at, so the index covers both in one scan instead of two separate ones.

The single-post detail endpoint is cached separately (see Caching above). The list isn't, for the same reasons.

Before this hit real traffic I'd also run `EXPLAIN` on the list query once the dataset grows, and look at a full-text index if the `icontains` search starts showing up slow in query logs.

---

## Background tasks

When a post goes live there's work that shouldn't hold up the response: notifying the author, triggering webhooks, updating a search index.

The current setup (`blog/tasks.py`) spins up a daemon thread and returns immediately. The thread just logs the event for now. In production it would call a Celery task instead, using the same function signature.

I didn't use Celery here because it needs a broker running (Redis or RabbitMQ), which complicates local setup. The function signature is `notify_post_published(post_id, title, author)` regardless, so switching the implementation is a one-file change.

In production I'd want:
- Celery + Redis broker
- `autoretry_for=(Exception,)` with exponential backoff and `max_retries=3`
- A dead-letter queue for tasks that exhaust retries
- Monitoring via Flower locally, Datadog in prod

It fires when a post is created as published, or when a draft is updated to published.

---

## Assumptions

- Every registered user is a potential author. There's no reader-only role.
- Tags are created on first use. There's no separate tag management UI.
- Posts have a single author. Co-authorship is out of scope.
- Slugs are auto-generated and deduplicated. Authors can't set them directly.
- Excerpt auto-fills from the first 300 characters of content if left empty.

---

## How I used AI tools

I used Claude Code to help build this.

The initial structure came from prompts: app layout, model definitions, API endpoints, React component shells, the axios client. I directed the architecture and let the tool handle the repetitive parts of translating that into code.

Things I wrote or corrected directly:

- The caching decision and where to apply it. The first version cached too aggressively, including list endpoints where invalidation doesn't work cleanly.
- Slug collision handling in the model layer.
- `_post_qs()` as a shared queryset instead of repeating `select_related` calls in every endpoint.
- The background task trigger point, what fires it, and when not to fire it (e.g. re-publishing an already-published post shouldn't re-trigger).

A couple of places where I changed the generated output: the frontend 401 retry logic originally used a `failedQueue` pattern to handle concurrent requests hitting the refresh endpoint at the same time. It's technically correct but unnecessary complexity for this scope, so I replaced it with a simple single-retry. The tests also started too broad, covering things like "draft post has no published_at" which doesn't guard against any real regression. I trimmed those and kept only the cases that would catch an actual bug.

---

## One thing I'd do differently

Start with Redis instead of `LocMemCache`. Celery uses Redis as its broker anyway, so setting it up from day one would've removed two separate "swap this out in production" caveats. The README wouldn't need to explain the limitation if it just wasn't there.
