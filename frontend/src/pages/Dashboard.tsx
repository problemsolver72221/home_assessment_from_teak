import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import PostCard from "../components/PostCard";
import { useAuth } from "../contexts/AuthContext";
import type { PaginatedResponse, PostSummary } from "../types";

type Filter = "all" | "draft" | "published";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (filter !== "all") params.set("status", filter);
    client
      .get<PaginatedResponse<PostSummary>>(`/my/posts?${params}`)
      .then(({ data }) => {
        setPosts(data.items);
        setCount(data.count);
      })
      .finally(() => setLoading(false));
  }, [page, filter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await client.delete(`/posts/${id}`);
    load();
  };

  const totalPages = Math.ceil(count / 20);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome, {user?.username}</p>
        </div>
        <Link to="/posts/new" className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 transition">
          + New post
        </Link>
      </div>

      <div className="flex gap-2 mb-5">
        {(["all", "published", "draft"] as Filter[]).map((s) => (
          <button key={s} onClick={() => { setFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition ${
              filter === s ? "bg-gray-900 text-white" : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}>
            {s}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-400 self-center">{count} post{count !== 1 ? "s" : ""}</span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="bg-white rounded-lg border border-gray-200 p-5 h-24 animate-pulse" />)}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-3">No posts yet.</p>
          <Link to="/posts/new" className="text-blue-600 hover:underline text-sm">Write your first post →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} showStatus
              onEdit={(id) => navigate(`/posts/${id}/edit`)}
              onDelete={handleDelete} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40">Previous</button>
          <span className="text-sm text-gray-500">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}