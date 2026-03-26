import './globals.css';

export const metadata = {
  title: 'BeeSmart — Dashboard Apicole',
  description: 'Tableau de bord intelligent pour la gestion de vos ruchers',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
