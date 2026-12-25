import { Link } from 'react-router';
import PolyCompanion from '../components/PolyCompanion';

export default function NotFoundView() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-6 px-6 py-20 text-center">
      <div className="pointer-events-none">
        <PolyCompanion view="not-found" level={1} xp={0} status="wrong" position="relative" scale={1.5} />
      </div>
      <h1 className="text-5xl font-black uppercase text-slate-900">Lost the trail</h1>
      <p className="text-lg font-medium text-slate-600">Poly looked everywhere, but this page doesn't exist.</p>
      <Link
        to="/"
        className="rounded-xl border-4 border-black bg-yellow-300 px-8 py-3 font-black uppercase text-black shadow-[4px_4px_0_0_#000]"
      >
        Back home
      </Link>
    </section>
  );
}
