
import { redirect } from 'next/navigation';

export default function AdminPage() {
  // For now, we'll redirect to the login page.
  // Later, this will be protected and redirect to dashboard.
  redirect('/admin/dashboard');

  return null;
}
