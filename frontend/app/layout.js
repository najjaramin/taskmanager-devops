import './globals.css';

export const metadata = {
  title: 'TaskManager',
  description: 'Application de gestion des taches'
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
