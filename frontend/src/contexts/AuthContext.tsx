import React, { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";
import type { User, Tokens } from "../types";

interface ProfileData {
  first_name?: string;
  last_name?: string;
  bio?: string;
  avatar_url?: string;
  website?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<void>;
  updateProfile: (data: ProfileData) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Start loading only when a token exists — avoids a synchronous setLoading(false) in the effect
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("access_token"))
  );

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) return;
    client
      .get<User>("/auth/me")
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const storeTokens = (tokens: Tokens) => {
    localStorage.setItem("access_token", tokens.access_token);
    localStorage.setItem("refresh_token", tokens.refresh_token);
  };

  const login = async (username: string, password: string) => {
    const { data } = await client.post<Tokens>("/auth/login", { username, password });
    storeTokens(data);
    const { data: me } = await client.get<User>("/auth/me");
    setUser(me);
  };

  const register = async (
    username: string,
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => {
    const { data } = await client.post<Tokens>("/auth/register", {
      username,
      email,
      password,
      first_name: firstName,
      last_name: lastName,
    });
    storeTokens(data);
    const { data: me } = await client.get<User>("/auth/me");
    setUser(me);
  };

  const updateProfile = async (data: ProfileData) => {
    const { data: updated } = await client.put<User>("/auth/me/profile", data);
    setUser(updated);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
