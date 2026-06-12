import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import client from "../api/client";

interface FormState {
  title: string;
  content: string;
  excerpt: string;
  status: "draft" | "published";
  tags: string;
}

export default function PostEditor() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState<FormState>({
    title: "", content: "", excerpt: "", status: "draft", tags: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const stored = sessionStorage.getItem(`edit_post_${id}`);
    if (stored) {
      const post = JSON.parse(stored);
      setForm({
        title: post.title,
        content: post.content,
        excerpt: post.excerpt,
        status: post.status,
        tags: post.tags.map((t: { name: string }) => t.name).join(", "),
      });
    }
  }, [id]);

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { title: form.title, content: form.content, excerpt: form.excerpt, status: form.status, tags };
    try {
      if (isEditing && id) {
        await client.put(`/posts/${id}`, payload);
      } else {
        await client.post("/posts", payload);
      }
      navigate("/dashboard");
    } catch {
      setError("Failed to save post. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isEditing ? "Edit post" : "New post"}</h1>
      {error && <p className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-md px-4 py-2 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input type="text" required value={form.title} onChange={set("title")} placeholder="Post title"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
          <textarea required rows={14} value={form.content} onChange={set("content")} placeholder="Write your post here…"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 resize-y font-mono" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt <span className="text-gray-400 font-normal">(optional)</span></label>
          <input type="text" value={form.excerpt} onChange={set("excerpt")} placeholder="Short summary"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags <span className="text-gray-400 font-normal">(comma-separated)</span></label>
          <input type="text" value={form.tags} onChange={set("tags")} placeholder="e.g. tech, design"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select value={form.status} onChange={set("status")}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving}
            className="bg-gray-900 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition">
            {saving ? "Saving…" : isEditing ? "Save changes" : "Create post"}
          </button>
          <button type="button" onClick={() => navigate("/dashboard")}
            className="px-4 py-2 rounded-md text-sm border border-gray-300 text-gray-600 hover:bg-gray-50 transition">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}