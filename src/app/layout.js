import "./globals.css";

export const metadata = {
  title: "Xander Creditors",
  description: "Xander Creditors: Streamlining financial solutions with secure loan management, personalized client services, and innovative digital finance strategies. Trusted by individuals and businesses across Malawi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icons/logo.png" type="image/png" />
        <title>{metadata.title}</title>
      </head>
      <body className="">{children}</body>
    </html>
  );
}
