import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "@/lib/store";

export function LoginPage() {
  const { login, pushToast } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = login(email, password);
    if (!res.ok || !res.user) {
      setError(res.message);
      pushToast(res.message, "error");
      return;
    }
    if (nextPath) {
      navigate(nextPath);
    } else if (res.user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/akun");
    }
  };

  return (
    <div className="container" style={{ padding: "42px 20px", maxWidth: 460 }}>
      <div className="card">
        <h1 className="page-title" style={{ margin: "0 0 8px", fontSize: 24 }}>
          Masuk ke Akun
        </h1>
        <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
          Masuk untuk kelola pesanan, wishlist, dan alamat Anda.
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@bemssmi.com"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Kata Sandi</label>
            <input
              type="password"
              className="form-control"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            Masuk
          </button>
        </form>

        <p style={{ textAlign: "center", margin: "16px 0 0", fontSize: 14, color: "var(--muted)" }}>
          Belum punya akun?{" "}
          <Link
            to="/daftar"
            style={{ color: "var(--land-ink)", fontWeight: 700, textDecoration: "underline" }}
          >
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
