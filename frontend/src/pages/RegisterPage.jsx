import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await register(form);
      navigate("/moments");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-line bg-paper p-7 shadow-panel">
        <div className="pointer-events-none absolute -right-[70px] -top-[95px] h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,123,84,0.24),transparent_70%)]" />
        <h1 className="m-0">Create Account</h1>
        <p className="mt-2">
          Build your private timeline of important memories.
        </p>
        <form onSubmit={onSubmit}>
          <label className="mt-5 grid gap-2 font-bold text-ink-deep">
            Name
            <input
              className="field-control"
              name="name"
              value={form.name}
              onChange={onChange}
              required
            />
          </label>
          <label className="mt-4 grid gap-2 font-bold text-ink-deep">
            Email
            <input
              className="field-control"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
            />
          </label>
          <label className="mt-4 grid gap-2 font-bold text-ink-deep">
            Password
            <input
              className="field-control"
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              required
              minLength={8}
            />
          </label>
          {error && <p className="mt-4 font-bold text-[#b80f1b]">{error}</p>}
          <button
            className="btn-primary mt-4 w-full"
            disabled={loading}
            type="submit"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </form>
        <p className="mt-4">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
