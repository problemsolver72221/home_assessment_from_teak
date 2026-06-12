import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-semibold text-lg text-gray-900">
          Teak Blog
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <span className="text-gray-500">Hi, {user.username}</span>
              <Link to="/dashboard" className="text-gray-700 hover:text-gray-900">
                Dashboard
              </Link>
              <Link
                to="/posts/new"
                className="bg-gray-900 text-white px-3 py-1.5 rounded-md hover:bg-gray-700 transition"
              >
                New post
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-500 hover:text-gray-900"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-gray-900">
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