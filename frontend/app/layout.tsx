import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Maison – Fashion House',
  description: 'Discover premium fashion. Curated collections for every occasion.',
  keywords: 'fashion, clothing, ethnic wear, western wear, accessories, India',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: 'Montserrat', fontSize: 15, fontWeight: 500 },
              success: { iconTheme: { primary: '#c9a96e', secondary: '#fff' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
