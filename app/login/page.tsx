"use client";

import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { authenticate } from "../actions";

export default function LoginPage() {
  const [message, formAction, pending] = useActionState(authenticate, "");
  const [isRegister, setIsRegister] = useState(false);
  const [values, setValues] = useState({ name: "", shopName: "", email: "", password: "" });
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [info, setInfo] = useState("");

  const bind = (key: keyof typeof values) => ({
    id: key,
    name: key,
    required: true,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues({ ...values, [key]: e.target.value }),
  });

  return (
    <main className="login">
      <section className="login-story">
        <Link className="brand" href="/">
          <Image className="brand-icon" src="/icon.png" alt="" width={36} height={36} />
          <span className="brand-name"><span>cata</span><span>tin</span></span>
        </Link>
        <div>
          <h1>Usaha yang baik dimulai dari dicatat.</h1>
          <p>Tak perlu laporan rumit. Cukup dua angka setiap hari untuk mengenali perjalanan usahamu, sedikit demi sedikit.</p>
        </div>
        <small>Pelan-pelan saja. Yang penting tercatat.</small>
      </section>

      <section className="login-panel">
        <div className="login-box">
          <h2>{isRegister ? "Buat akun baru." : "Selamat datang lagi."}</h2>
          <p className="muted">{isRegister ? "Simpan catatan usahamu di akunmu sendiri." : "Masuk dan lanjutkan cerita usahamu hari ini."}</p>
          <form action={formAction}>
            <input type="hidden" name="mode" value={isRegister ? "register" : "login"} />
            {isRegister && (
              <>
                <label htmlFor="name">Nama</label>
                <input {...bind("name")} autoComplete="name" />
                <label htmlFor="shopName">Nama usaha</label>
                <input {...bind("shopName")} autoComplete="organization" />
              </>
            )}
            <label htmlFor="email">Email</label>
            <input {...bind("email")} type="email" autoComplete="email" placeholder="nama@email.com" />
            <label htmlFor="password">Kata sandi</label>
            <div className="password">
              <input {...bind("password")} type={showPassword ? "text" : "password"} minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} />
              <button type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <div className="login-options">
              <label><input type="checkbox" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Ingat saya</label>
              {!isRegister && <button type="button" className="link" onClick={() => setInfo("Fitur reset kata sandi belum tersedia.")}>Lupa kata sandi?</button>}
            </div>
            <button type="submit" className="primary" disabled={pending}>{pending ? "Memproses…" : isRegister ? "Daftar" : "Masuk ke Catatin"}</button>
          </form>
          <p className="notice" role="status">{message || info}</p>
          <Link className="secondary" href="/">Kembali ke beranda</Link>
          <p className="muted">
            {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
            <button type="button" className="link" onClick={() => setIsRegister(!isRegister)}>{isRegister ? "Masuk" : "Daftar"}</button>
            {" · "}<a className="link" href="mailto:halo@catatain.id">Hubungi kami</a>
          </p>
        </div>
      </section>
    </main>
  );
}