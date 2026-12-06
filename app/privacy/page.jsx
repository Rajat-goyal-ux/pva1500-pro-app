export const metadata = {
  title: 'Privacy policy | PVA-1500 Pro',
  description: 'How PVA-1500 Pro handles inspection files, Google sign-in and advertising.',
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-8 leading-relaxed text-slate-300">
      <nav aria-label="Site navigation" className="flex gap-5 text-sm text-cyan-200">
        <a href="/">Analysis tool</a>
        <a href="/guides">Guides</a>
      </nav>
      <h1 className="font-syne text-3xl font-bold text-white">Privacy policy</h1>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Inspection files and reports</h2>
        <p>The analysis tool reads selected CSV files in your browser and generates PDF and XLSX downloads locally. The CSV analysis workflow does not upload the inspection files to a server.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Google sign-in</h2>
        <p>If you choose Google sign-in, Firebase Authentication handles your sign-in and can store your session on your device. The app uses account information such as your display name to identify your session.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Advertising on guides</h2>
        <p>When advertising is enabled, guide articles may display Google AdSense ads. Google and its partners may use cookies or similar technologies to serve and measure ads. Learn how Google handles this information and how to manage ad personalisation.</p>
        <ul className="list-inside list-disc space-y-1 text-cyan-200">
          <li><a href="https://policies.google.com/technologies/partner-sites" className="underline">How Google uses information from sites that use its services</a></li>
          <li><a href="https://myadcenter.google.com/" className="underline">Google My Ad Center</a></li>
        </ul>
      </section>
    </main>
  );
}
