import { Sparkles } from 'lucide-react';

export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-xl w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <div className="flex items-center gap-3 text-emerald-400 mb-3">
          <Sparkles className="w-6 h-6" />
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Coding Agent Initializer
          </h1>
        </div>
        <p className="mt-3 text-slate-400 leading-relaxed">
          Service Unavailable. Please check back later.
        </p>
      </div>
    </main>
  );
}
