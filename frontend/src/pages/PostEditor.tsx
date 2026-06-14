import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import client from "../api/client";
import { useToast } from "../contexts/ToastContext";

interface FormState {
  title: string;
  content: string;
  excerpt: string;
  status: "draft" | "published";
  tags: string;
}

const initialForm: FormState = {
  title: "",
  content: "",
  excerpt: "",
  status: "draft",
  tags: "",
};

export default function PostEditor() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const { toast } = useToast();
  const [form, setForm] = useState<FormState>(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    client.get(`/my/posts/${id}`).then(({ data }) => {
      setForm({
        title: data.title,
        content: data.content,
        excerpt: data.excerpt ?? "",
        status: data.status,
        tags: (data.tags as { name: string }[]).map((t) => t.name).join(", "),
      });
    });
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = {
      title: form.title,
      content: form.content,
      excerpt: form.excerpt,
      status: form.status,
      tags,
    };
    try {
      if (isEditing && id) {
        await client.put(`/my/posts/${id}`, payload);
        toast("Post updated successfully.");
      } else {
        await client.post("/posts", payload);
        toast("Post created successfully.");
      }
      navigate("/dashboard");
    } catch {
      toast("Failed to save post. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/dashboard" className="text-sm text-gray-500 hover:text-gray-900 mb-3 inline-block">
        ← Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditing ? "Edit post" : "New post"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            type="text"
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="Post title"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
          <textarea
            name="content"
            required
            rows={14}
            value={form.content}
            onChange={handleChange}
            placeholder="Write your post here…"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 resize-y font-mono"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Excerpt <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            name="excerpt"
            value={form.excerpt}
            onChange={handleChange}
            placeholder="Short summary"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags <span className="text-gray-400 font-normal">(comma-separated)</span>
          </label>
          <input
            type="text"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="e.g. tech, design"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-gray-900 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition"
          >
            {saving ? "Saving…" : isEditing ? "Save changes" : "Create post"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 rounded-md text-sm border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
