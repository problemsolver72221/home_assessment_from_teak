import { useCallback, useEffect, useState } from "react";
import client from "../api/client";
import type { PaginatedResponse, PostSummary } from "../types";

interface Filters {
  status?: string;
  search?: string;
}

export function usePosts(endpoint: string, page: number, { status, search }: Filters = {}) {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [count, setCount] = useState(0);
  const [fetchedKey, setFetchedKey] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const key = `${endpoint}:${page}:${status ?? ""}:${search ?? ""}:${reloadKey}`;
  const loading = fetchedKey !== key;

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page) });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    client
      .get<PaginatedResponse<PostSummary>>(`${endpoint}?${params}`)
      .then(({ data }) => {
        if (active) {
          setPosts(data.items);
          setCount(data.count);
        }
      })
      .finally(() => {
        if (active) setFetchedKey(key);
      });
    return () => { active = false; };
  }, [endpoint, page, status, search, key]);

  const reload = useCallback(() => setReloadKey(k => k + 1), []);

  return { posts, count, loading, reload };
}
