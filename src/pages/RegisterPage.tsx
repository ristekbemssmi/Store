import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "@/lib/store";

export function RegisterPage() {
  const { register, pushToast } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = register({ name, email, phone, password });
    if (!res.ok) {
      setError(res.message);
      pushToast(res.message, "error");
      return;
    }
    navigate("/akun");
  };

  return (
    <div className="container" style={{ padding: "42px 20px", maxWidth: 480 }}>
      <div className="card">
        <h1 className="page-title" style={{ margin: "0 0 8px", fontSize: 24 }}>
          Buat Akun Baru
        </h1>
        <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
          Simpan alamat kos/rumah agar checkout lebih cepat dan pantau riwayat transaksi.
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Lengkap *</label>
            <input
              type="text"
              className="form-control"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Raka Pratama"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@mahasiswa.id"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Nomor WhatsApp</label>
            <input
              type="text"
              className="form-control"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Kata Sandi (min. 6 karakter) *</label>
            <input
              type="password"
              className="form-control"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            Daftar Akun
          </button>
        </form>

        <p style={{ textAlign: "center", margin: "16px 0 0", fontSize: 14, color: "var(--muted)" }}>
          Sudah punya akun?{" "}
          <Link
            to="/login"
            style={{ color: "var(--land-ink)", fontWeight: 700, textDecoration: "underline" }}
          >
            Masuk di Sini
          </Link>
        </p>
      </div>
    </div>
  );
}
