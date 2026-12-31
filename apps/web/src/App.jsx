function App() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-white">

      {/* Brand Logo */}
      <div className="flex animate-[fadeIn_800ms_ease-out] flex-col items-center gap-5 px-6">

        <img
          src="/zentrix-logo.png"
          alt="ZENTRIX ERP"
          className="h-auto w-[min(620px,85vw)] object-contain"
        />

        <p className="text-center text-sm font-medium tracking-[1.5px] text-green-900">
          The Intelligence Behind Business.
        </p>

      </div>

      {/* Footer */}
      <footer className="absolute bottom-7 text-center text-xs tracking-wide text-slate-400">
        © 2026 ZENTRIX ERP. All rights reserved.
      </footer>

    </main>
  )
}

export default App