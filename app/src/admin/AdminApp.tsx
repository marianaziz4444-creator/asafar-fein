'use client';

import { LogOut } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { AdminPages } from './AdminPages';
import { supabase } from './client';
import { currentStep, explain, type Step } from './session';
import { SignIn } from './SignIn';

type View = Step | { name: 'loading' } | { name: 'no-key' } | { name: 'failed'; message: string };

export function AdminApp() {
  const [view, setView] = useState<View>({ name: 'loading' });

  async function refresh() {
    const db = supabase();
    if (!db) return setView({ name: 'no-key' });
    try {
      setView(await currentStep(db));
    } catch (error) {
      setView({ name: 'failed', message: explain(error) });
    }
  }

  useEffect(() => {
    // One microtask later, so the first render is never updated from inside the effect.
    void Promise.resolve().then(refresh);
    const listener = supabase()?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setView({ name: 'password' });
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await supabase()?.auth.signOut({ scope: 'local' });
  }

  const signedIn = view.name === 'in' || view.name === 'not-admin' || view.name === 'enroll' || view.name === 'code';

  return (
    <div className="min-h-dvh bg-soft">
      <header className="border-b border-line bg-white">
        <div className="wrap flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Image src="/images/logo.webp" alt="أسافر فين؟" width={1236} height={1126} className="h-16 w-auto" />
            <span className="text-lg font-semibold">لوحة التحكم</span>
          </div>
          {signedIn && (
            <button type="button" onClick={signOut} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-medium">
              <LogOut aria-hidden size={18} />
              خروج
            </button>
          )}
        </div>
      </header>

      <main id="main" className="wrap py-8">
        {view.name === 'loading' && <p role="status">ثواني، بنفتح اللوحة…</p>}
        {view.name === 'no-key' && <p>اللوحة لسه مش متوصلة بقاعدة البيانات.</p>}
        {view.name === 'failed' && (
          <div className="flex flex-col items-start gap-4">
            <p role="alert">{view.message}</p>
            <button type="button" onClick={refresh} className={`${button.primary} cursor-pointer`}>جرّب تاني</button>
          </div>
        )}
        {(view.name === 'password' || view.name === 'enroll' || view.name === 'code') && (
          <SignIn key={view.name} step={view} onDone={refresh} />
        )}
        {view.name === 'not-admin' && <p role="alert">الحساب ده مالوش صلاحية على اللوحة.</p>}
        {view.name === 'in' && <AdminPages role={view.role} />}
      </main>
    </div>
  );
}
