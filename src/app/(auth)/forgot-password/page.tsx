'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Camera, Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/shared/Footer';
import { useToast } from '@/components/shared/Toast';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate sending recovery email
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
      showToast('Recovery link sent to your email!', 'success');
    }, 1500);
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-900/20">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary dark:bg-primary/20">
              <Camera className="h-8 w-8" />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-outfit font-extrabold tracking-tight">
            Reset Password
          </h2>
          <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            We'll send you a link to recover your account
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
          <div className="bg-white dark:bg-slate-950 py-8 px-6 shadow-xl border border-slate-100 dark:border-slate-800/80 rounded-2xl sm:px-10">
            {!isSubmitted ? (
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold mb-2">
                    Email address
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-bold shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20 active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isLoading ? 'Sending Link...' : 'Send Recovery Link'}
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="flex justify-center">
                  <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-pulse" />
                </div>
                <h3 className="text-lg font-bold">Check Your Email</h3>
                <p className="text-sm text-slate-500 dark:text-slate-450 leading-relaxed">
                  We have sent a password reset link to <span className="font-semibold">{email}</span>. Please check your inbox and click the link to reset your password.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="text-xs font-semibold text-primary hover:underline hover:text-primary-dark"
                  >
                    Didn't get the email? Try again
                  </button>
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-900 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-dark hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to log in
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
