'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router   = useRouter();
  const setAuth  = useAuthStore(s => s.setAuth);
  const [tab, setTab]       = useState<'login'|'register'>('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm]     = useState({ email: '', password: '', name: '', phone: '' });

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const fn = tab === "login" ? authApi.login : authApi.register;

    const data =
      tab === "login"
        ? { email: form.email, password: form.password }
        : form;

    const res = await fn(data);

    // ✅ IMPORTANT: handle backend errors
    if (!res || res.error) {
      throw new Error(res?.error || "Authentication failed");
    }

    // ✅ FIXED: no more res.data
    setAuth(res.user, res.token);

    toast.success(
      tab === "login"
        ? "Welcome back! 👋"
        : "Account created! 🎉"
    );

    router.push("/");
  } catch (err: any) {
    // ✅ FIXED: fetch-style error handling
    toast.error(err.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
 };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="font-display text-3xl font-bold tracking-[4px]">MAISON</div>
          <div className="font-body text-[9px] tracking-[6px] text-maison-400">FASHION HOUSE</div>
        </div>

        {/* Tabs */}
        <div className="flex bg-stone-100 rounded-lg p-1 mb-6">
          {(['login','register'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 text-xs font-body font-semibold rounded-md transition-all ${tab === t ? 'bg-white shadow text-ink' : 'text-stone-400 hover:text-ink'}`}>
              {t === 'login' ? 'SIGN IN' : 'REGISTER'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <input placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              className="input rounded-lg" required />
          )}
          <input type="email" placeholder="Email Address" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
            className="input rounded-lg" required />
          <input type="password" placeholder="Password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
            className="input rounded-lg" required />
          {tab === 'register' && (
            <input placeholder="Phone Number (optional)" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              className="input rounded-lg" />
          )}
          <button type="submit" disabled={loading} className="w-full btn-primary rounded-lg py-4 disabled:opacity-50">
            {loading ? 'Please wait…' : tab === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <p className="text-center font-body text-xs text-stone-400 mt-6">
          {tab === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')} className="text-maison-400 font-semibold hover:underline">
            {tab === 'login' ? 'Register' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
