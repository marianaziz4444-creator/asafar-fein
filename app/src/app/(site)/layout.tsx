import { Footer } from '@/components/Footer';
import { CompareTray } from '@/features/CompareTray';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Footer />
      <CompareTray />
    </>
  );
}
