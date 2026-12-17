import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { Layout } from "@/components/Layout";
import { StoreProvider } from "@/lib/store";
import { AboutPage } from "@/pages/AboutPage";
import { AccountPage } from "@/pages/AccountPage";
import { AdminPage } from "@/pages/AdminPage";
import { CartPage } from "@/pages/CartPage";
import { CatalogPage } from "@/pages/CatalogPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { DokuSimulatorPage } from "@/pages/DokuSimulatorPage";
import { HomePage } from "@/pages/HomePage";
import { InvoicePage } from "@/pages/InvoicePage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PaymentStatusPage } from "@/pages/PaymentStatusPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { TrackOrderPage } from "@/pages/TrackOrderPage";

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, search]);
  return null;
}

function StorefrontRoutes() {
  const location = useLocation();
  if (location.pathname.startsWith("/admin")) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <m.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/katalog" element={<CatalogPage />} />
          <Route path="/produk/:slug" element={<ProductDetailPage />} />
          <Route path="/keranjang" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/doku-simulator/:invoiceNumber" element={<DokuSimulatorPage />} />
          <Route path="/pembayaran/status/:invoiceNumber" element={<PaymentStatusPage />} />
          <Route path="/invoice/:invoiceNumber" element={<InvoicePage />} />
          <Route path="/lacak-pesanan" element={<TrackOrderPage />} />
          <Route path="/tentang" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/daftar" element={<RegisterPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/akun" element={<AccountPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </m.div>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <StoreProvider>
            <ScrollToTop />
            <StorefrontRoutes />
          </StoreProvider>
        </MotionConfig>
      </LazyMotion>
    </BrowserRouter>
  );
}
