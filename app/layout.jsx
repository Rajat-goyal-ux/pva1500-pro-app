import './globals.css';

export const viewport = {
  themeColor: '#020408',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata = {
  title: 'PVA-1500 Pro | Solar I-V Curve Analysis Platform',
  description: 'Compare PVA-1500 CSV measurements with expected Isc and Voc, try downloadable practice data, and export PDF or XLSX results.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Official Google AdSense Account Verification Meta Tag */}
        <meta name="google-adsense-account" content="ca-pub-2090516545725907" />

        {/* Google Fonts Preconnect */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Syne:wght@600;700;800;900&display=swap"
          rel="stylesheet"
        />

      </head>
      <body className="bg-[#020408] text-white min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
