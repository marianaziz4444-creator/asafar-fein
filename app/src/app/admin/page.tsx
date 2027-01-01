import type { Metadata } from 'next';
import { AdminApp } from '@/admin/AdminApp';

export const metadata: Metadata = { title: 'لوحة التحكم', robots: { index: false, follow: false } };

// Only the shell is public. Everything shown inside it comes from the database
// after a two-step sign-in, and the database checks every request again.
export default function AdminPage() {
  return <AdminApp />;
}
