'use client';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 w-full">
      <div className="w-full max-w-md bg-surface-container-low p-10 flex flex-col gap-8 relative shadow-[0_0_40px_rgba(238,194,36,0.05)] ambient-glow">
        <header className="text-center space-y-2 relative z-10">
          <h1 className="font-headline text-3xl font-semibold tracking-tight text-on-surface">Welcome Back to ReadUp.</h1>
          <p className="font-label text-sm text-on-surface-variant uppercase tracking-widest">Authenticate to continue</p>
        </header>

        <form className="space-y-6 relative z-10">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block" htmlFor="email">Email</label>
              <input 
                className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 text-on-surface font-label py-2 px-0 transition-colors duration-150 outline-none" 
                id="email" 
                name="email" 
                placeholder="Enter your email" 
                required 
                type="email" 
              />
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block" htmlFor="password">Password</label>
                <a className="font-label text-xs text-on-surface-variant hover:text-on-surface transition-colors duration-150 hover:underline" href="#">Forgot?</a>
              </div>
              <input 
                className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 text-on-surface font-label py-2 px-0 transition-colors duration-150 outline-none" 
                id="password" 
                name="password" 
                placeholder="Enter your password" 
                required 
                type="password" 
              />
            </div>
          </div>

          <div className="pt-2">
            <button className="w-full bg-primary hover:bg-primary-dim text-on-primary font-label font-bold py-3 px-4 uppercase tracking-widest transition-colors duration-150 flex items-center justify-center gap-2" type="submit">
              <span>Sign In</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </form>

        <div className="flex flex-col items-center gap-4 mt-2 relative z-10">
          <span className="font-label text-xs text-on-surface-variant uppercase tracking-widest">— or —</span>
          <Link className="font-label text-sm text-on-surface hover:text-primary transition-colors duration-150 border-b border-transparent hover:border-primary pb-0.5" href="/register">
            Join as a Guest / Register
          </Link>
        </div>

        <div className="absolute top-4 right-4 opacity-10 pointer-events-none">
          <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>timer</span>
        </div>
      </div>
    </main>
  );
}
