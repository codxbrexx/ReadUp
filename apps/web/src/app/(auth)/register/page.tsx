'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useState } from 'react';

const registerSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await api.post('/auth/register', data);
      toast.success('Account created successfully! Please login.');
      router.push('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to register account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative z-10 w-full max-w-[440px] mx-auto mt-20 bg-surface-container-low p-10 sm:p-14 ambient-glow">
      {/* Header */}
      <header className="text-center mb-12">
        <h1 className="text-4xl font-black tracking-tighter text-primary font-headline mb-3">ReadUp</h1>
        <h2 className="text-on-surface-variant font-label text-xs uppercase tracking-[0.2em]">Initiate Sequence</h2>
      </header>

      {/* Signup Form */}
      <form className="space-y-8" onSubmit={handleSubmit(onSubmit)}>
        
        {/* Input Group: Name */}
        <div className="flex flex-col gap-2 group">
          <label className="font-label text-[0.65rem] uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors duration-150" htmlFor="name">Full Name</label>
          <input 
            {...register('name')}
            className="w-full bg-transparent border-0 border-b-2 border-outline-variant/30 text-on-surface py-2 px-0 font-body text-xl focus:ring-0 focus:border-primary transition-colors duration-150 placeholder:text-on-surface-variant/20 outline-none" 
            id="name" 
            placeholder="Jane Doe" 
            type="text" 
            disabled={isLoading}
          />
          {errors.name && <p className="text-error text-xs font-label">{errors.name.message}</p>}
        </div>

        {/* Input Group: Email */}
        <div className="flex flex-col gap-2 group">
          <label className="font-label text-[0.65rem] uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors duration-150" htmlFor="email">Email Address</label>
          <input 
            {...register('email')}
            className="w-full bg-transparent border-0 border-b-2 border-outline-variant/30 text-on-surface py-2 px-0 font-body text-xl focus:ring-0 focus:border-primary transition-colors duration-150 placeholder:text-on-surface-variant/20 outline-none" 
            id="email" 
            placeholder="jane@example.com" 
            type="email" 
            disabled={isLoading}
          />
          {errors.email && <p className="text-error text-xs font-label">{errors.email.message}</p>}
        </div>

        {/* Input Group: Password */}
        <div className="flex flex-col gap-2 group">
          <label className="font-label text-[0.65rem] uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors duration-150" htmlFor="password">Password</label>
          <input 
            {...register('password')}
            className="w-full bg-transparent border-0 border-b-2 border-outline-variant/30 text-on-surface py-2 px-0 font-body text-xl focus:ring-0 focus:border-primary transition-colors duration-150 placeholder:text-on-surface-variant/20 outline-none" 
            id="password" 
            placeholder="••••••••" 
            type="password" 
            disabled={isLoading}
          />
          {errors.password && <p className="text-error text-xs font-label">{errors.password.message}</p>}
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button 
            disabled={isLoading}
            className="w-full bg-primary text-on-primary font-label font-bold text-xs py-4 px-6 uppercase tracking-[0.15em] hover:bg-primary-dim transition-colors duration-150 flex justify-center items-center gap-2 group disabled:opacity-50" 
            type="submit"
          >
            {isLoading ? 'Creating...' : 'Create Account'}
            <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform duration-150">arrow_forward</span>
          </button>
        </div>
      </form>

      {/* Divider */}
      <div className="mt-10 mb-8 flex items-center gap-4">
        <div className="h-px bg-outline-variant/15 flex-1"></div>
        <span className="font-label text-[0.65rem] text-on-surface-variant uppercase tracking-widest">Or Authenticate</span>
        <div className="h-px bg-outline-variant/15 flex-1"></div>
      </div>

      {/* Social Providers */}
      <div className="flex flex-col gap-3">
        <button className="w-full bg-transparent border border-outline-variant/15 text-on-surface font-label text-xs py-3 px-4 uppercase tracking-wider hover:bg-surface-container-high transition-colors duration-150 flex items-center justify-center gap-3" type="button">
          Continue with Google
        </button>
        <button className="w-full bg-transparent border border-outline-variant/15 text-on-surface font-label text-xs py-3 px-4 uppercase tracking-wider hover:bg-surface-container-high transition-colors duration-150 flex items-center justify-center gap-3" type="button">
          Continue with Apple
        </button>
      </div>

      {/* Footer link */}
      <div className="mt-12 text-center">
        <p className="font-label text-[0.7rem] text-on-surface-variant uppercase tracking-wide">
          Already registered? 
          <Link className="text-primary hover:text-primary-dim transition-colors duration-150 ml-1 border-b border-primary/30 hover:border-primary pb-0.5" href="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
