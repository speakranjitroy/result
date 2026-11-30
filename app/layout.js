import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { Poppins, Open_Sans } from 'next/font/google';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-poppins', display: 'swap' });
const openSans = Open_Sans({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-opensans', display: 'swap' });

export const metadata = {
  title: 'Result',
  description: 'Check your result',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${openSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
