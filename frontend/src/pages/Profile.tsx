import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { displayName } from "../types";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const name = displayName(user);
  const initials = name[0].toUpperCase();
  const bio = user.author_profile?.bio;

  return (
    <div className="max-w-md mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-500 hover:text-gray-900 mb-6 inline-block"
      >
        ← Back
      </button>

      <div className="flex items-center gap-4 mb-5">
        <div className="w-14 h-14 rounded-full bg-gray-900 text-white flex items-center justify-center text-xl font-semibold shrink-0">
          {initials}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{name}</h1>
          <p className="text-sm text-gray-400">@{user.username}</p>
        </div>
      </div>

      {bio ? (
        <p className="text-gray-600 text-sm mb-6">{bio}</p>
      ) : (
        <p className="text-gray-400 text-sm italic mb-6">No bio yet.</p>
      )}

      <Link
        to="/profile/edit"
        className="inline-block bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 transition"
      >
        Edit profile
      </Link>
    </div>
  );
}
