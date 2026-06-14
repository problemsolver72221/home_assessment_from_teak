import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PostCard from "../components/PostCard";
import Pagination from "../components/Pagination";
import SkeletonList from "../components/SkeletonList";
import { usePosts } from "../hooks/usePosts";

export default function Home() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const { posts, count, loading } = usePosts("/posts", page, { search: query });
  const totalPages = Math.ceil(count / 10);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search);
  };

  const clearSearch = () => {
    setSearch("");
    setQuery("");
    setPage(1);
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
          <button
            type="submit"
            className="bg-gray-900 text-white px-3 py-1.5 rounded-md text-sm"
          >
            Search
          </button>
          {query && (
            <button type="button" onClick={clearSearch} className="text-sm text-gray-500">
              Clear
            </button>
          )}
        </form>
      </div>

      {loading ? (
        <SkeletonList />
      ) : posts.length === 0 ? (
        <p className="text-gray-500">No posts found.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onCardClick={() => navigate(`/posts/${post.slug}`)}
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
