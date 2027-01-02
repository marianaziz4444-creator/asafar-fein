import { Footer } from '@/components/Footer';
import { CompareTray } from '@/features/CompareTray';
import { PageCounter } from '@/features/PageCounter';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Footer />
      <CompareTray />
      <PageCounter />
    </>
  );
}
