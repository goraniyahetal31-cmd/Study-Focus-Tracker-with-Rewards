'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRegister } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/utils';
import { BookOpen, Loader2 } from 'lucide-react';

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "Passwords don't match",
    path: ['password_confirmation'],
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { mutate: register_, isPending, error } = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-2xl">
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)]">
          <BookOpen className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Create account</h1>
        <p className="text-sm text-[var(--muted-foreground)]">Start tracking your focus today</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          {getErrorMessage(error)}
        </div>
      )}

      <form onSubmit={handleSubmit((data) => register_(data))} className="space-y-4">
        {[
          { field: 'name' as const, label: 'Full Name', type: 'text', placeholder: 'Jane Smith', auto: 'name' },
          { field: 'email' as const, label: 'Email', type: 'email', placeholder: 'you@example.com', auto: 'email' },
          { field: 'password' as const, label: 'Password', type: 'password', placeholder: '••••••••', auto: 'new-password' },
          { field: 'password_confirmation' as const, label: 'Confirm Password', type: 'password', placeholder: '••••••••', auto: 'new-password' },
        ].map(({ field, label, type, placeholder, auto }) => (
          <div key={field}>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">{label}</label>
            <input
              {...register(field)}
              type={type}
              autoComplete={auto}
              placeholder={placeholder}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
            />
            {errors[field] && <p className="mt-1 text-xs text-red-400">{errors[field]?.message}</p>}
          </div>
        ))}

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-[var(--primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
