import { useEffect, useState } from "react";
import client from "../api/client";
import PostCard from "../components/PostCard";
import type { PaginatedResponse, PostSummary } from "../types";

export default function Home() {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set("search", query);
    client
      .get<PaginatedResponse<PostSummary>>(`/posts?${params}`)
      .then(({ data }) => {
        setPosts(data.items);
        setCount(data.count);
      })
      .finally(() => setLoading(false));
  }, [page, query]);

  const totalPages = Math.ceil(count / 10);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Latest posts</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          <button type="submit" className="bg-gray-900 text-white px-3 py-1.5 rounded-md text-sm">
            Search
          </button>
          {query && (
            <button type="button" onClick={() => { setSearch(""); setQuery(""); setPage(1); }} className="text-sm text-gray-500">
              Clear
            </button>
          )}
        </form>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-5 h-28 animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="text-gray-500">No posts found.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40">
            Previous
          </button>
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </div>
  );
}