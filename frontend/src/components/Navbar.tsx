import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function avatarInitials(firstName: string, lastName: string, username: string): string {
  if (firstName || lastName) {
    return [firstName[0] ?? "", lastName[0] ?? ""]
      .filter(Boolean)
      .join("")
      .toUpperCase();
  }
  return username.slice(0, 2).toUpperCase();
}

function UserAvatar({ initials }: { initials: string }) {
  return (
    <div className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-semibold select-none cursor-pointer hover:bg-gray-700 transition">
      {initials}
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const initials = user
    ? avatarInitials(user.first_name, user.last_name, user.username)
    : "";

  const displayName =
    user
      ? [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username
      : "";

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-semibold text-lg text-gray-900">
          Teak Blog
        </Link>

        <div className="flex items-center gap-6 text-sm">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-gray-900 font-medium"
              >
                Posts
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={open}
                >
                  <UserAvatar initials={initials} />
                </button>

                {open && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-xs font-medium text-gray-900 truncate">{displayName}</p>
                      <p className="text-xs text-gray-400 truncate">{user.username}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                    >
                      Edit profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-gray-50 transition"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-gray-900 font-medium">
                Sign in
              </Link>
              <Link
                to="/register"
                className="bg-gray-900 text-white px-3 py-1.5 rounded-md hover:bg-gray-700 transition"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
