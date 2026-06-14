import { Link } from "react-router-dom";
import type { PostSummary } from "../types";

interface Props {
  post: PostSummary;
  showStatus?: boolean;
  isOwn?: boolean;
  onDelete?: (id: string) => void;
  onCardClick?: () => void;
}

export default function PostCard({ post, showStatus = false, isOwn = false, onDelete, onCardClick }: Props) {
  const date = new Date(post.published_at ?? post.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article
      onClick={onCardClick}
      className={`bg-white rounded-lg border p-5 transition-all ${
        isOwn ? "border-l-4 border-l-blue-400 border-gray-200" : "border-gray-200"
      } ${onCardClick ? "cursor-pointer hover:border-gray-300 hover:shadow-md" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {showStatus && (
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full mb-2 inline-block ${
                post.status === "published"
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {post.status}
            </span>
          )}
          <h2 className="text-lg font-semibold text-gray-900 leading-snug mb-1">
            {post.title}
          </h2>
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span>
              <Link
                to={`/authors/${post.author.username}`}
                onClick={(e) => e.stopPropagation()}
                className="hover:underline hover:text-gray-600"
              >
                @{post.author.username}
              </Link>
              {" · "}{date}
            </span>
            {isOwn && (
              <span className="bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded-full">
                Your post
              </span>
            )}
            {post.tags.length > 0 && (
              <span className="flex gap-1 flex-wrap">
                {post.tags.map((t) => (
                  <span key={t.id} className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                    {t.name}
                  </span>
                ))}
              </span>
            )}
          </div>
        </div>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(post.id);
            }}
            className="shrink-0 text-xs text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-md transition"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
