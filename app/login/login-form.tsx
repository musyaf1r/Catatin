"use client";

import {
  ArrowRight,
  Boxes,
  ChartNoAxesCombined,
  CircleCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { authenticate, signInWithGoogle } from "../actions";

const features = [
  {
    id: "reports",
    icon: ChartNoAxesCombined,
    label: (
      <>
        Lihat
        <br />
        Laporan
      </>
    ),
    color: "text-app-accent",
  },
  {
    id: "spending",
    icon: Wallet,
    label: (
      <>
        Kelola
        <br />
        Pengeluaran
      </>
    ),
    color: "text-app-warning",
  },
  {
    id: "stock",
    icon: Boxes,
    label: (
      <>
        Pantau
        <br />
        Stok
      </>
    ),
    color: "text-app-warning",
  },
  {
    id: "finance",
    icon: CircleCheck,
    label: (
      <>
        Atur
        <br />
        Keuangan
      </>
    ),
    color: "text-app-accent",
  },
];

const inputClass =
  "w-full rounded-xl border border-app-line bg-app-bg py-3 pr-3.5 text-sm text-app-text placeholder:text-app-muted focus:border-app-accent focus:outline-none focus:ring-2 focus:ring-app-accent/20";

function Brand() {
  return (
    <>
      Cata<span className="text-app-accent">tin</span>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

export default function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const [message, formAction, pending] = useActionState(authenticate, "");
  const [isRegister, setIsRegister] = useState(false);
  const [values, setValues] = useState({
    name: "",
    shopName: "",
    email: "",
    password: "",
  });
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [info, setInfo] = useState("");

  const bind = (key: keyof typeof values) => ({
    id: key,
    name: key,
    required: true,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues({ ...values, [key]: e.target.value }),
  });

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-gradient-to-br from-app-strong via-app-strong to-app-accent/10 text-app-text lg:grid-cols-[minmax(0,1.3fr)_minmax(440px,0.7fr)]">
      {/* Dekorasi sudut: oranye di kiri-atas & kanan-bawah, hijau tosca di tengah-atas & kiri-bawah */}
      <div className="pointer-events-none absolute -top-28 -left-28 size-56 rounded-full bg-gradient-to-br from-app-warning to-app-warning/20" />
      <div className="pointer-events-none absolute -top-48 left-[42%] size-[26rem] rounded-full bg-gradient-to-b from-app-accent/5 to-app-accent/25" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 size-96 rounded-full bg-gradient-to-tr from-app-accent/35 to-app-accent/10" />
      <div className="pointer-events-none absolute -right-24 -bottom-32 size-72 rounded-full bg-gradient-to-br from-app-warning/60 to-app-warning" />

      <section className="relative flex flex-col px-6 py-6 sm:px-10 lg:min-h-screen lg:px-14">
        <Link
          className="flex w-fit items-center gap-3 text-2xl font-bold"
          href="/"
        >
          <Image
            className="size-11 rounded-xl bg-white object-contain p-0.5"
            src="/logol.png"
            alt=""
            width={44}
            height={44}
          />
          <span>
            <Brand />
          </span>
        </Link>

        <div className="grid flex-1 content-center gap-6 py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-app-accent/30 bg-gradient-to-br from-app-surface to-app-bg px-3.5 py-2 text-xs font-semibold shadow-sm">
              <ChartNoAxesCombined size={16} className="text-app-warning" />
              Kelola Keuangan Usahamu
            </div>
            <h1 className="max-w-[560px] text-[clamp(34px,4vw,50px)] leading-[1.2] font-bold">
              Usaha yang baik dimulai dari{" "}
              <span className="text-app-accent">dicatat.</span>
            </h1>
            <p className="mt-4 max-w-[440px] text-sm leading-7 text-app-muted sm:text-base">
              <strong className="font-semibold text-app-text">Catatin</strong>{" "}
              membantu kamu mencatat penjualan, pengeluaran, laba, dan stok
              dengan mudah untuk usaha yang lebih terorganisir.
            </p>

            <div className="mt-8 grid max-w-[380px] grid-cols-4 gap-3">
              {features.map(({ id, icon: Icon, label, color }) => (
                <div
                  className="flex flex-col items-center gap-2 text-center text-xs font-medium"
                  key={id}
                >
                  <span
                    className={`grid size-14 place-items-center rounded-2xl border border-app-line bg-gradient-to-br from-app-surface to-app-bg shadow-sm sm:size-16 ${color}`}
                  >
                    <Icon size={24} />
                  </span>
                  <span className="leading-5">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto w-full max-w-[640px]">
            <Image
              className="h-auto w-full object-contain"
              src="/aset-login.png"
              alt="Ilustrasi toko kecil dengan kalkulator dan koin rupiah"
              width={1785}
              height={1024}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          <ShieldCheck className="text-app-accent" size={18} />
          Aman, Mudah, dan Terpercaya
        </div>
      </section>

      <section className="relative grid place-items-center px-5 py-8 sm:px-8 lg:min-h-screen lg:px-10">
        <div className="w-full max-w-[480px] rounded-[28px] border border-app-accent/40 bg-gradient-to-br from-app-accent/10 via-app-surface/80 to-app-surface/80 p-7 shadow-[0_24px_64px_var(--app-shadow)] backdrop-blur sm:p-9">
          <Link className="mx-auto mb-5 flex w-fit flex-col items-center gap-1 text-3xl font-bold" href="/">
            <Image className="size-14 object-contain" src="/logol.png" alt="" width={56} height={56} />
            <span><Brand /></span>
          </Link>

          <h2 className="text-[28px] leading-tight font-bold">
            {isRegister ? "Buat akun baru." : "Selamat datang lagi."}
          </h2>
          <p className="mt-1.5 mb-6 text-sm text-app-muted">
            {isRegister
              ? "Simpan catatan usahamu di akunmu sendiri."
              : "Masuk dan lanjutkan cerita usahamu hari ini."}
          </p>

          <form action={formAction}>
            <input
              type="hidden"
              name="mode"
              value={isRegister ? "register" : "login"}
            />
            {isRegister && (
              <>
                <label
                  className="mb-1.5 block text-xs font-medium"
                  htmlFor="name"
                >
                  Nama
                </label>
                <input
                  className={`${inputClass} mb-4 pl-3.5`}
                  {...bind("name")}
                  autoComplete="name"
                  placeholder="Nama lengkap"
                />
                <label
                  className="mb-1.5 block text-xs font-medium"
                  htmlFor="shopName"
                >
                  Nama usaha
                </label>
                <input
                  className={`${inputClass} mb-4 pl-3.5`}
                  {...bind("shopName")}
                  autoComplete="organization"
                  placeholder="Nama tokomu"
                />
              </>
            )}

            <label className="mb-1.5 block text-xs font-medium" htmlFor="email">
              Email
            </label>
            <span className="relative mb-4 block">
              <Mail
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-app-muted"
                size={17}
              />
              <input
                className={`${inputClass} pl-11`}
                {...bind("email")}
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
              />
            </span>

            <label
              className="mb-1.5 block text-xs font-medium"
              htmlFor="password"
            >
              Kata sandi
            </label>
            <span className="relative block">
              <LockKeyhole
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-app-muted"
                size={17}
              />
              <input
                className={`${inputClass} pl-11`}
                {...bind("password")}
                type={showPassword ? "text" : "password"}
                minLength={isRegister ? 8 : undefined}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder="Masukkan kata sandi"
              />
              <button
                className="absolute top-1/2 right-3.5 grid -translate-y-1/2 text-app-muted"
                type="button"
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>

            <div className="mt-4 flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs">
                <input
                  className="size-4 accent-app-accent"
                  type="checkbox"
                  name="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Ingat saya
              </label>
              {!isRegister && (
                <button
                  className="text-xs font-medium text-app-accent underline"
                  type="button"
                  onClick={() =>
                    setInfo("Fitur reset kata sandi belum tersedia.")
                  }
                >
                  Lupa kata sandi?
                </button>
              )}
            </div>

            <button
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-app-accent to-app-accent/80 px-4 py-3 text-sm font-bold text-app-accent-foreground shadow-sm transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
              type="submit"
              disabled={pending}
            >
              {pending
                ? "Memproses…"
                : isRegister
                  ? "Daftar"
                  : "Masuk ke Catatin"}
              {!pending && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-app-muted">
            <span className="h-px flex-1 bg-app-line" />
            atau
            <span className="h-px flex-1 bg-app-line" />
          </div>

          {googleEnabled ? (
            <form action={signInWithGoogle}>
              <button
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-app-line px-4 py-3 text-sm font-medium transition-colors hover:bg-app-bg"
                type="submit"
              >
                <GoogleIcon />
                {isRegister ? "Daftar dengan Google" : "Masuk dengan Google"}
              </button>
            </form>
          ) : (
            <button
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-app-line px-4 py-3 text-sm font-medium transition-colors hover:bg-app-bg"
              type="button"
              onClick={() => setInfo("Login dengan Google belum dikonfigurasi.")}
            >
              <GoogleIcon />
              {isRegister ? "Daftar dengan Google" : "Masuk dengan Google"}
            </button>
          )}

          <p
            className="mt-3 min-h-5 text-center text-xs text-app-accent"
            role="status"
          >
            {message || info}
          </p>
          <p className="mt-2 text-center text-sm text-app-muted">
            {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
            <button
              className="font-semibold text-app-accent underline"
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setInfo("");
              }}
            >
              {isRegister ? "Masuk" : "Daftar sekarang"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
