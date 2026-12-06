export default function GuidesLayout({ children }) {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
      <nav aria-label="Site navigation" className="flex flex-wrap gap-5 border-b border-slate-700 pb-5 text-sm text-cyan-200">
        <a href="/">Analysis tool</a>
        <a href="/guides">Guides</a>
        <a href="/privacy">Privacy policy</a>
      </nav>
      <main className="pt-8">{children}</main>
    </div>
  );
}
