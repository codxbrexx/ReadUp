'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useState } from 'react';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setLogin = useAuthStore((state) => state.login);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', data);
      
      const { user, access_token } = response.data;
      setLogin(user, access_token);
      
      toast.success('Successfully logged in');
      router.push('/'); // Redirect to dashboard/home after login
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 w-full">
      <div className="w-full max-w-md bg-surface-container-low p-10 flex flex-col gap-8 relative shadow-[0_0_40px_rgba(238,194,36,0.05)] ambient-glow">
        <header className="text-center space-y-2 relative z-10">
          <h1 className="font-headline text-3xl font-semibold tracking-tight text-on-surface">Welcome Back to ReadUp.</h1>
          <p className="font-label text-sm text-on-surface-variant uppercase tracking-widest">Authenticate to continue</p>
        </header>

        <form className="space-y-6 relative z-10" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block" htmlFor="email">Email</label>
              <input 
                {...register('email')}
                className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 text-on-surface font-label py-2 px-0 transition-colors duration-150 outline-none" 
                id="email" 
                placeholder="Enter your email" 
                type="email" 
                disabled={isLoading}
              />
              {errors.email && <p className="text-error text-xs font-label mt-1">{errors.email.message}</p>}
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block" htmlFor="password">Password</label>
                <a className="font-label text-xs text-on-surface-variant hover:text-on-surface transition-colors duration-150 hover:underline" href="#">Forgot?</a>
              </div>
              <input 
                {...register('password')}
                className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 text-on-surface font-label py-2 px-0 transition-colors duration-150 outline-none" 
                id="password" 
                placeholder="Enter your password" 
                type="password" 
                disabled={isLoading}
              />
              {errors.password && <p className="text-error text-xs font-label mt-1">{errors.password.message}</p>}
            </div>
          </div>

          <div className="pt-2">
            <button 
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary-dim text-on-primary font-label font-bold py-3 px-4 uppercase tracking-widest transition-colors duration-150 flex items-center justify-center gap-2 disabled:opacity-50" 
              type="submit"
            >
              <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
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
