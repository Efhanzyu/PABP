import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MomentCard from "../components/MomentCard";

function MomentsPage() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMoments = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/moments");
      setItems(response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to load moments",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMoments();
  }, []);

  const handleDelete = async (id) => {
    const shouldDelete = window.confirm("Delete this moment?");
    if (!shouldDelete) return;

    try {
      await api.delete(`/moments/${id}`);
      setItems((previous) => previous.filter((item) => item._id !== id));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to delete moment",
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] p-6 max-md:p-4">
      <header className="mb-6 flex items-end justify-between gap-4 max-md:flex-col max-md:items-stretch">
        <div>
          <h1 className="m-0">Life Moments</h1>
          <p className="mt-1.5">
            {user?.name ? `Hello, ${user.name}` : "Your private timeline"}
          </p>
        </div>
        <div className="flex gap-3 max-md:flex-wrap">
          <Link to="/moments/new" className="btn-primary">
            Add Moment
          </Link>
          <button type="button" className="btn-subtle" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      {loading && <p>Loading moments...</p>}
      {error && <p className="font-bold text-[#b80f1b]">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <div className="mb-4 rounded-2xl border border-dashed border-line bg-white/70 p-6">
          <h2 className="m-0">No moments yet</h2>
          <p>
            Start with your first memory and add photos to bring it to life.
          </p>
          <Link to="/moments/new" className="btn-primary mt-4">
            Create First Moment
          </Link>
        </div>
      )}

      <section className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
        {items.map((item) => (
          <MomentCard key={item._id} item={item} onDelete={handleDelete} />
        ))}
      </section>
    </div>
  );
}

export default MomentsPage;
