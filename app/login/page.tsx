"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../components/icon";

function Brand() {
  return <Link className="brand" href="/" aria-label="Catatain, beranda"><span className="brand-mark"><span /></span><span>catatain<span className="brand-period">.</span></span></Link>;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function submitLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setMessage("Isi email dan kata sandi untuk melanjutkan.");
      return;
    }
    setMessage("Login belum terhubung. Catatan demo tetap bisa kamu buka.");
  }

  return (
    <main className="login-shell">
      <section className="login-story">
        <Brand />
        <div className="login-story-content">
          <div className="login-kicker"><span>✦</span> Ruang kecil untuk usahamu</div>
          <h1>Usaha yang baik<br />dimulai dari <em>dicatat.</em></h1>
          <p>Tak perlu laporan rumit. Cukup dua angka setiap hari untuk mengenali perjalanan usahamu, sedikit demi sedikit.</p>
          <div className="login-mantra">Pelan-pelan saja. Yang penting tercatat.</div>
        </div>
        <div className="login-story-footer">© 2025 Catatain · Teman baik untuk usaha kecil</div>
      </section>
      <section className="login-panel">
        <div className="login-form-wrap">
          <h2>Selamat datang lagi.</h2>
          <p className="login-subtitle">Masuk dan lanjutkan cerita usahamu hari ini.</p>
          <form className="login-form" onSubmit={submitLogin}>
            <div className="login-field">
              <label htmlFor="email">Email</label>
              <div className="login-input-wrap"><Icon name="mail" size={17} /><input id="email" type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
            </div>
            <div className="login-field">
              <label htmlFor="password">Kata sandi</label>
              <div className="login-input-wrap"><Icon name="lock" size={17} /><input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan kata sandi" value={password} onChange={(event) => setPassword(event.target.value)} /><button className="password-toggle" type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword((current) => !current)}><Icon name="eye" size={17} /></button></div>
            </div>
            <div className="login-options">
              <label className="remember-option"><input type="checkbox" /> Ingat saya</label>
              <button type="button" className="forgot-link" onClick={() => setMessage("Fitur reset kata sandi belum tersedia.")}>Lupa kata sandi?</button>
            </div>
            <button type="submit" className="login-submit">Masuk ke Catatain <span>→</span></button>
          </form>
          {message && <p className="login-message" role="status">{message}</p>}
          <div className="login-separator">atau</div>
          <Link className="login-demo" href="/">Lanjutkan ke catatan demo</Link>
          <p className="signup-prompt">Belum punya akun? <a href="mailto:halo@catatain.id">Hubungi kami</a></p>
          <Link className="login-return" href="/">← Kembali ke beranda</Link>
        </div>
      </section>
    </main>
  );
}
