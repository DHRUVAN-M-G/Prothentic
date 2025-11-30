
import { redirect } from 'next/navigation';

export default function UserPage() {
  // For now, we'll redirect to the user dashboard page.
  // In a real app, you might have logic here to check if the user is logged in
  // and redirect to login if they are not.
  redirect('/user/dashboard');

  return null;
}
