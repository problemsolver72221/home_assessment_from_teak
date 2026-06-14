import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import client from "../api/client";
import type { AuthorPublic } from "../types";
import { displayName } from "../types";

export default function AuthorPage() {
  const { username } = useParams<{ username: string }>();
  const [author, setAuthor] = useState<AuthorPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) return;
    client
      .get<AuthorPublic>(`/auth/users/${username}`)
      .then(({ data }) => setAuthor(data))
      .catch(() => setError("Author not found."))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto mt-12 animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/3" />
        <div className="h-4 bg-gray-100 rounded w-1/4" />
        <div className="h-4 bg-gray-100 rounded w-2/3" />
      </div>
    );
  }

  if (error || !author) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 mb-4">{error || "Author not found."}</p>
        <Link to="/" className="text-blue-600 hover:underline text-sm">← Home</Link>
      </div>
    );
  }

  const name = displayName(author);

  return (
    <div className="max-w-md mx-auto">
      <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 mb-6 inline-block">
        ← All posts
      </Link>

      <div className="flex items-center gap-4 mb-4">
        <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center text-xl font-semibold text-gray-600 shrink-0">
          {name[0].toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{name}</h1>
          <p className="text-sm text-gray-400">@{author.username}</p>
        </div>
      </div>

      {author.bio && (
        <p className="text-gray-600 text-sm mb-4">{author.bio}</p>
      )}

      <p className="text-sm text-gray-400">
        {author.post_count} published post{author.post_count !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
