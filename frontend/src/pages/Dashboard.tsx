import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import PostCard from "../components/PostCard";
import Pagination from "../components/Pagination";
import SkeletonList from "../components/SkeletonList";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { usePosts } from "../hooks/usePosts";

type Filter = "all" | "draft" | "published";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const statusParam = filter !== "all" ? filter : undefined;
  const { posts, count, loading, error, reload } = usePosts("/my/posts", page, {
    status: statusParam,
  });
  const totalPages = Math.ceil(count / 20);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    try {
      await client.delete(`/my/posts/${id}`);
      toast("Post deleted.", "success");
      reload();
    } catch {
      toast("Failed to delete post.", "error");
    }
  };

  const handleFilterChange = (next: Filter) => {
    setFilter(next);
    setPage(1);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Posts</h1>
          <p className="text-sm text-gray-500">{user?.username}</p>
        </div>
        <Link
          to="/posts/new"
          className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 transition"
        >
          + New post
        </Link>
      </div>

      <div className="flex gap-2 mb-5">
        {(["all", "published", "draft"] as Filter[]).map((s) => (
          <button
            key={s}
            onClick={() => handleFilterChange(s)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition ${
              filter === s
                ? "bg-gray-900 text-white"
                : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-400 self-center">
          {count} post{count !== 1 ? "s" : ""}
        </span>
      </div>

      {loading ? (
        <SkeletonList />
      ) : error ? (
        <p className="text-red-500 text-sm py-8 text-center">{error}</p>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-3">No posts yet.</p>
          <Link to="/posts/new" className="text-blue-600 hover:underline text-sm">
            Write your first post →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              showStatus
              onDelete={handleDelete}
              onCardClick={() => navigate(`/posts/${post.id}/edit`)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      )}
    </div>
  );
}
