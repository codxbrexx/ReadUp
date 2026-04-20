'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  // Protect Dashboard routes
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null; // Avoid flashing content before redirect
  
  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col antialiased selection:bg-primary/30 selection:text-primary">
      {/* TopNavBar */}
      <nav className="bg-[#0c0e12] w-full px-8 py-4 sticky top-0 z-50 border-b border-surface-container-low/50 backdrop-blur-md bg-opacity-90">
        <div className="flex justify-between items-center max-w-[1440px] mx-auto">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-black tracking-tighter text-[#eec224] font-label">READUP</Link>
            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="font-label uppercase tracking-widest text-[11px] font-bold text-[#a5abb9] hover:text-[#e0e5f5] transition-colors duration-150 hover:bg-[#1b2029] hover:text-[#eec224] px-2 py-1">Practice</Link>
              <Link href="/statistics" className="font-label uppercase tracking-widest text-[11px] font-bold text-[#a5abb9] hover:text-[#e0e5f5] transition-colors duration-150 hover:bg-[#1b2029] hover:text-[#eec224] px-2 py-1">Statistics</Link>
              <Link href="/vault" className="font-label uppercase tracking-widest text-[11px] font-bold text-[#a5abb9] hover:text-[#e0e5f5] transition-colors duration-150 hover:bg-[#1b2029] hover:text-[#eec224] px-2 py-1">Vault</Link>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <span className="font-label text-[11px] font-bold text-[#eec224] tracking-widest uppercase">Lvl {user?.role === 'ADMIN' ? 'MAX' : '1'}</span>
            <span className="font-label text-[11px] font-bold text-on-surface-variant tracking-widest uppercase hidden sm:inline-block">User: {user?.name.split(' ')[0]}</span>
            
            <Link href="/profile">
              <button 
                className="text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
                title="Profile"
              >
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
              </button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col">
        {children}
      </main>

      {/* Footer Minimal */}
      <footer className="border-t border-surface-container-low bg-surface py-12 px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <span className="text-lg font-black tracking-tighter text-on-surface font-label opacity-50">READUP</span>
          <div className="flex gap-6">
            <a className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">Terms</a>
            <a className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy</a>
            <a className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
