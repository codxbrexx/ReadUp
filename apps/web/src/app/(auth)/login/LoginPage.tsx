'use client';

import Link from 'next/link';
import type { AxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { AuthLoginResponse } from '@/lib/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, BookOpen, UserX } from 'lucide-react';
import { ReadingParticlePanel } from '@/components/ui/ReadingParticlePanel';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setLogin = useAuthStore((state) => state.login);
  const loginAsGuest = useAuthStore((state) => state.loginAsGuest);
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isBtnHovered, setIsBtnHovered] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const handleGuestAccess = () => {
    loginAsGuest();
    toast.success('Browsing as guest — sign up to save progress');
    router.push('/dashboard');
  };

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await api.post<AuthLoginResponse>('/auth/login', data);
      const { user, access_token } = response.data;
      setLogin(user, access_token);
      toast.success('Welcome back! Redirecting…');
      router.push('/dashboard');
    } catch (error) {
      const message =
        (error as AxiosError<{ message?: string }>)?.response?.data?.message || 'Failed to login';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-4xl flex overflow-hidden"
        style={{
          background: '#0c0e12',
          border: '1px solid rgba(238,194,36,0.1)',
        }}
      >
        <div
          className="hidden md:flex flex-col w-1/2 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0a0c10 0%, #111319 100%)', minHeight: 600 }}
        >
          <ReadingParticlePanel />

          {/* Overlay branding */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-10 z-10 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mb-5 flex items-center justify-center w-14 h-14 rounded-full"
              style={{ background: 'linear-gradient(135deg, #eec224 0%, #f59e0b 100%)' }}
            >
              <BookOpen className="text-black" size={26} />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.45 }}
              className="font-headline text-4xl font-bold text-center mb-3"
              style={{ color: '#eec224' }}
            >
              ReadUp
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.78, duration: 0.45 }}
              className="font-label text-xs text-center uppercase tracking-[0.22em] max-w-[240px]"
              style={{ color: 'rgba(224,229,245,0.45)' }}
            >
              Read deeper. Think sharper. Every day.
            </motion.p>
          </div>

          {/* Bottom gradient fade */}
          <div
            className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
            style={{ background: 'linear-gradient(to top, #0a0c10, transparent)' }}
          />
          {/* Right edge separator */}
          <div
            className="absolute top-0 right-0 bottom-0 w-px pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, transparent, rgba(238,194,36,0.15), transparent)' }}
          />
        </div>

        <div className="flex-1 flex flex-col justify-center p-8 md:p-12" style={{ background: '#0c0e12' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Mobile logo */}
            <div className="flex md:hidden items-center gap-2 mb-8">
              <BookOpen size={20} style={{ color: '#eec224' }} />
              <span className="font-headline text-xl font-bold" style={{ color: '#eec224' }}>
                ReadUp
              </span>
            </div>

            <h1
              className="font-headline text-3xl font-bold mb-1"
              style={{ color: '#e0e5f5' }}
            >
              Welcome back
            </h1>
            <p
              className="font-label text-sm mb-8"
              style={{ color: 'rgba(165,171,185,0.75)' }}
            >
              Sign in to continue your reading journey
            </p>

            {/* Google SSO */}
            <button
              type="button"
              className="w-full flex items-center justify-center gap-3 mb-6 py-3 px-4 font-label text-sm transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#a5abb9',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = 'rgba(238,194,36,0.06)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')
              }
              onClick={() => toast.info('Google SSO coming soon')}
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="relative flex items-center my-6">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <span
                className="mx-4 font-label text-xs uppercase tracking-widest"
                style={{ color: 'rgba(165,171,185,0.4)' }}
              >
                or
              </span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
            </div>

            {/* Form */}
            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              {/* Email */}
              <div className="space-y-1.5">
                <label
                  className="font-label text-[0.68rem] uppercase tracking-widest block"
                  style={{ color: 'rgba(165,171,185,0.7)' }}
                  htmlFor="email"
                >
                  Email <span style={{ color: '#eec224' }}>*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  disabled={isLoading}
                  {...register('email')}
                  className="w-full font-label text-sm py-3 px-4 outline-none transition-all duration-200 placeholder:opacity-30"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#e0e5f5',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(238,194,36,0.45)')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                />
                {errors.email && (
                  <p className="font-label text-xs mt-1" style={{ color: '#ed7f64' }}>
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label
                    className="font-label text-[0.68rem] uppercase tracking-widest"
                    style={{ color: 'rgba(165,171,185,0.7)' }}
                    htmlFor="password"
                  >
                    Password <span style={{ color: '#eec224' }}>*</span>
                  </label>
                  <a
                    href="#"
                    className="font-label text-xs transition-colors duration-150"
                    style={{ color: 'rgba(238,194,36,0.7)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#eec224')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(238,194,36,0.7)')}
                  >
                    Forgot?
                  </a>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    placeholder="••••••••"
                    disabled={isLoading}
                    {...register('password')}
                    className="w-full font-label text-sm py-3 pl-4 pr-11 outline-none transition-all duration-200 placeholder:opacity-30"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#e0e5f5',
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(238,194,36,0.45)')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 transition-colors duration-150"
                    style={{ color: 'rgba(165,171,185,0.5)' }}
                    onClick={() => setIsPasswordVisible((v) => !v)}
                    aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                  >
                    {isPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="font-label text-xs mt-1" style={{ color: '#ed7f64' }}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <div className="pt-2">
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  onHoverStart={() => setIsBtnHovered(true)}
                  onHoverEnd={() => setIsBtnHovered(false)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative w-full overflow-hidden font-label font-bold text-sm py-3 px-6 uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #eec224 0%, #f59e0b 100%)',
                    color: '#0c0e12',
                    boxShadow: isBtnHovered ? '0 0 32px rgba(238,194,36,0.3)' : 'none',
                  }}
                >
                  <span>{isLoading ? 'Signing In…' : 'Sign In'}</span>
                  <ArrowRight size={16} />
                  {/* Shimmer */}
                  <AnimatePresence>
                    {isBtnHovered && !isLoading && (
                      <motion.span
                        key="shimmer"
                        initial={{ left: '-100%' }}
                        animate={{ left: '120%' }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: 'easeInOut' }}
                        className="absolute top-0 bottom-0 w-16 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
                          filter: 'blur(6px)',
                        }}
                      />
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </form>

            {/* Guest access */}
            <div className="relative flex items-center mt-6 mb-1">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <span
                className="mx-4 font-label text-[0.6rem] uppercase tracking-widest"
                style={{ color: 'rgba(165,171,185,0.3)' }}
              >
                or
              </span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            </div>

            <button
              type="button"
              onClick={handleGuestAccess}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 font-label text-xs uppercase tracking-widest transition-all duration-200 group"
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.07)',
                color: 'rgba(165,171,185,0.5)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(165,171,185,0.2)';
                e.currentTarget.style.color = 'rgba(165,171,185,0.75)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                e.currentTarget.style.color = 'rgba(165,171,185,0.5)';
              }}
            >
              <UserX size={13} />
              Continue as Guest
              <span
                className="font-label text-[0.55rem] uppercase tracking-wider px-1.5 py-0.5 ml-1"
                style={{
                  background: 'rgba(165,171,185,0.08)',
                  border: '1px solid rgba(165,171,185,0.12)',
                  color: 'rgba(165,171,185,0.4)',
                }}
              >
                limited
              </span>
            </button>

            {/* Footer */}
            <p
              className="font-label text-xs text-center mt-5"
              style={{ color: 'rgba(165,171,185,0.45)' }}
            >
              Don&apos;t have an account?{' '}
              <Link
                href="/register"
                className="transition-colors duration-150"
                style={{ color: 'rgba(238,194,36,0.8)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#eec224')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(238,194,36,0.8)')}
              >
                Create one →
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </main>
  );
}
