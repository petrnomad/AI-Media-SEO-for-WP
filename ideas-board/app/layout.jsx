import './globals.css';

export const metadata = {
  title: 'Nápady – veřejná nástěnka',
  description:
    'Kdokoliv může přidat nápad a kdokoliv se k němu může přihlásit. Bez registrace, vše veřejné.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="cs">
      <body>
        <header className="site-header">
          <div className="wrap">
            <h1>
              <a href="/">Nápady</a>
            </h1>
            <p>
              Napiš nápad, na který hledáš lidi. Ostatní se k němu přihlásí.
              Žádná registrace, všechno je veřejné.
            </p>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="site-footer">
          Veřejná nástěnka nápadů · nepiš sem nic, co nechceš mít veřejné
        </footer>
      </body>
    </html>
  );
}
