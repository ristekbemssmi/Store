import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="container page-shell page-narrow">
      <div className="card empty-state" style={{ textAlign: "center", padding: "56px 24px" }}>
        <h1 className="page-title" style={{ fontSize: 38, marginBottom: 8 }}>
          404
        </h1>
        <h2 className="card-heading" style={{ justifyContent: "center" }}>
          Halaman Tidak Ditemukan
        </h2>
        <p className="muted" style={{ marginBottom: 22 }}>
          Rute yang Anda buka tidak tersedia di BEM SSMI Official Store.
        </p>
        <div className="action-row" style={{ justifyContent: "center" }}>
          <Link to="/" className="btn btn-primary">
            Ke Beranda
          </Link>
          <Link to="/katalog" className="btn btn-outline">
            Jelajahi Katalog
          </Link>
        </div>
      </div>
    </div>
  );
}
