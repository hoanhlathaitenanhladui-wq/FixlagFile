import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 py-16">
        <div className="w-full rounded-[2rem] border border-slate-800 bg-slate-900/95 p-10 shadow-2xl">
          <div className="text-center">
            <p className="inline-flex rounded-full bg-emerald-500/15 px-4 py-1 text-sm font-semibold text-emerald-300">
              Fix Lag PC Tool
            </p>

            <h1 className="mt-8 text-5xl font-bold text-white">
              Chấm dứt tình trạng máy lag 🚀
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
              Tool tối ưu hóa PC giúp tăng FPS, giảm lag và cải thiện hiệu năng máy tính.
            </p>
          </div>

          <div className="mt-10 flex justify-center gap-4">
            <Link
              href="/register"
              className="rounded-full bg-emerald-500 px-8 py-4 font-semibold text-black hover:bg-emerald-400"
            >
              Mua ngay
            </Link>

            <Link
              href="/login"
              className="rounded-full border border-slate-700 px-8 py-4 font-semibold hover:bg-slate-800"
            >
              Demo
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}