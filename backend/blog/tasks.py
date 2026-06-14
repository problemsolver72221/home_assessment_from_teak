import logging
import threading

logger = logging.getLogger(__name__)


def _do_notify_published(post_id: str, title: str, author: str) -> None:
    """
    Runs in a background thread.
    Currently logs the event. In production this would fan out to:
    email the author, trigger a webhook, queue a search-index update.
    """
    try:
        logger.info(
            "post.published post_id=%s title=%r author=%s",
            post_id,
            title,
            author,
        )
    except Exception:
        logger.exception("notify_published failed for post %s", post_id)


def notify_post_published(post_id: str, title: str, author: str) -> None:
    """Fire-and-forget notification when a post goes live.

    Uses a daemon thread so the HTTP response returns immediately and the
    server can shut down without waiting for the task to finish.

    Production replacement: a Celery task backed by Redis with the same interface,
    just swap the implementation here. See README for the full production story.
    """
    thread = threading.Thread(
        target=_do_notify_published,
        args=(post_id, title, author),
        daemon=True,
    )
    thread.start()
