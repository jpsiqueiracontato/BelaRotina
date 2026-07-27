import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bela Rotina - Acompanhamento do Bebê',
  description: 'App completo para registrar a rotina do bebê com IA de voz, sono, mamadas, fraldas, leite e dados.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#f8f9fa] text-[#191c1d] min-h-screen font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
