import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-surface">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Página não encontrada</h2>
      <p className="text-sm text-slate-600 mb-4">A página que você está procurando não existe.</p>
      <Link
        href="/"
        className="px-4 py-2 bg-rose-500 text-white rounded-xl text-xs font-bold hover:bg-rose-600 transition-colors"
      >
        Voltar para o Início
      </Link>
    </div>
  );
}
