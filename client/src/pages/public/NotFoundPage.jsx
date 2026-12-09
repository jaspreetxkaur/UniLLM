import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center space-y-5 text-[#F2EFE8]">
      <div className="w-12 h-12 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.14)] flex items-center justify-center text-[#FF7849]">
        <Compass className="w-6 h-6" />
      </div>
      <div className="space-y-2">
        <span className="text-xs font-mono text-[#42D6A4] uppercase tracking-widest">404</span>
        <h1 className="text-3xl font-extrabold text-white">Route Not Found</h1>
        <p className="text-xs text-[#A6A39C] max-w-md mx-auto">
          The requested console or gateway documentation path does not exist or has moved.
        </p>
      </div>
      <div className="flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>
        <Link
          to="/app"
          className="px-5 py-2.5 rounded-lg bg-[#141615] hover:bg-[#1E2220] border border-[rgba(242,239,232,0.14)] text-xs font-semibold text-white"
        >
          Open Console
        </Link>
      </div>
    </div>
  );
}

