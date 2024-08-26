import "./globals.css";

export const metadata = {
  title: "Xander Creditors",
  description: "Streamlining financial solutions with secure loan management, personalized client services, and innovative digital finance strategies. Trusted by individuals and businesses across Malawi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />

        {/* Open Graph metadata */}
        <meta property="og:title" content={metadata.title} />
        <meta property="og:url" content="https://www.xandercreditors.com/" />
        <meta property="og:type" content="website" />

        {/* Twitter Card metadata */}
        <meta name="twitter:title" content={metadata.title} />
        <meta name="twitter:card" content="summary" />

        {/* Favicon */}
        <link rel="icon" href="/icons/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icons/logo.png" />
        <link rel="shortcut icon" href="/icons/logo.png" type="image/png" />
      </head>
      <body className="">{children}</body>
    </html>
  );
}
