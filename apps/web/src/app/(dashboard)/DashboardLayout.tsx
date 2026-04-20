'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { useHydrated } from '@/hooks/useHydrated';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isGuest, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login');
    }
  }, [hydrated, isAuthenticated, router]);

  if (!hydrated || !isAuthenticated) return null;

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  const navLink = (href: string, label: string) => {
    const isActive = pathname === href;
    return (
      <Link
        href={href}
        className="font-label uppercase tracking-widest text-[11px] font-bold transition-colors duration-150 px-2 py-1 border-b-2"
        style={{
          color: isActive ? '#eec224' : 'rgba(165,171,185,0.7)',
          borderColor: isActive ? '#eec224' : 'transparent',
        }}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col antialiased selection:bg-primary/30 selection:text-primary">
      {/* TopNavBar */}
      <nav className="bg-[#0c0e12] w-full px-8 py-4 sticky top-0 z-50 border-b border-surface-container-low/50">
        <div className="flex justify-between items-center max-w-[1440px] mx-auto">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-black tracking-tighter text-[#eec224] font-label">
              READUP
            </Link>
            <div className="hidden md:flex items-center gap-2">
              {navLink('/dashboard', 'Practice')}
              {!isGuest && (
                <>
                  {navLink('/dashboard/statistics', 'Statistics')}
                  {navLink('/dashboard/vault', 'Vault')}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isGuest ? (
              <div className="flex items-center gap-3">
                <span
                  className="font-label text-[10px] uppercase tracking-widest px-2 py-1"
                  style={{
                    background: 'rgba(165,171,185,0.08)',
                    border: '1px solid rgba(165,171,185,0.15)',
                    color: 'rgba(165,171,185,0.55)',
                  }}
                >
                  Guest
                </span>
                <Link
                  href="/register"
                  className="font-label text-[11px] font-bold uppercase tracking-widest py-1.5 px-3 transition-all duration-150"
                  style={{ background: 'linear-gradient(135deg,#eec224,#f59e0b)', color: '#0c0e12' }}
                >
                  Sign Up
                </Link>
                <button
                  onClick={handleLogout}
                  className="font-label text-[10px] uppercase tracking-widest transition-colors duration-150 px-2 py-1"
                  style={{ color: 'rgba(165,171,185,0.5)' }}
                >
                  Exit
                </button>
              </div>
            ) : (
              <>
                <span className="font-label text-[11px] font-bold text-[#eec224] tracking-widest uppercase">
                  Lvl {user?.role === 'ADMIN' ? 'MAX' : '1'}
                </span>
                <span className="font-label text-[11px] font-bold text-on-surface-variant tracking-widest uppercase hidden sm:inline-block">
                  {user?.name?.split(' ')[0]}
                </span>
                <Link href="/dashboard/profile">
                  <button
                    className="text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
                    title="Profile"
                  >
                    <span
                      className="material-symbols-outlined text-2xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      account_circle
                    </span>
                  </button>
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center p-1"
                  title="Log out"
                >
                  <span className="material-symbols-outlined text-lg">logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col">{children}</main>

      <footer className="border-t border-surface-container-low bg-surface py-12 px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <Link href="/" className="text-lg font-black tracking-tighter text-on-surface font-label opacity-50 hover:opacity-100 transition-opacity">
            READUP
          </Link>
          <div className="flex gap-6">
            <a className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">
              Terms
            </a>
            <a className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">
              Privacy
            </a>
            <a className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
