import { Link } from "react-router-dom";
import type { PostSummary } from "../types";

interface Props {
  post: PostSummary;
  showStatus?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function PostCard({ post, showStatus = false, onEdit, onDelete }: Props) {
  const date = new Date(post.published_at ?? post.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-sm transition">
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
          <Link to={`/posts/${post.slug}`}>
            <h2 className="text-lg font-semibold text-gray-900 hover:text-blue-600 leading-snug mb-1">
              {post.title}
            </h2>
          </Link>
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span>{post.author.username} · {date}</span>
            {post.tags.length > 0 && (
              <span className="flex gap-1">
                {post.tags.map((t) => (
                  <span key={t.id} className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                    {t.name}
                  </span>
                ))}
              </span>
            )}
          </div>
        </div>
        {(onEdit || onDelete) && (
          <div className="flex gap-2 shrink-0">
            {onEdit && (
              <button onClick={() => onEdit(post.id)} className="text-xs text-blue-600 hover:underline">
                Edit
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(post.id)} className="text-xs text-red-500 hover:underline">
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}