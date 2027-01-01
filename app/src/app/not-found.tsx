import Link from 'next/link';
import { button } from '@/components/button';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-3xl">الصفحة دي مش موجودة</h1>
        <p>ممكن اللينك يكون غلط، أو الفندق مش معروض دلوقتي.</p>
        <Link href="/hotels/" className={button.primary}>شوفوا الفنادق</Link>
      </main>
      <Footer />
    </>
  );
}
