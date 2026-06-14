import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import client from "../api/client";
import SkeletonList from "../components/SkeletonList";
import type { Post } from "../types";

export default function PostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    client
      .get<Post>(`/posts/${slug}`)
      .then(({ data }) => setPost(data))
      .catch(() => setError("Post not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <SkeletonList rows={4} />;

  if (error || !post) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 mb-4">{error || "Post not found."}</p>
        <Link to="/" className="text-blue-600 hover:underline">← Back</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 mb-6 inline-block">
        ← All posts
      </Link>
      <h1 className="text-3xl font-bold text-gray-900 mb-3">{post.title}</h1>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link
          to={`/authors/${post.author.username}`}
          className="hover:underline hover:text-gray-900"
        >
          @{post.author.username}
        </Link>
        {post.published_at && (
          <>
            <span>·</span>
            <span>{new Date(post.published_at).toLocaleDateString()}</span>
          </>
        )}
        {post.tags.map((t) => (
          <span key={t.id} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">
            {t.name}
          </span>
        ))}
      </div>
      <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">{post.content}</div>
    </div>
  );
}
