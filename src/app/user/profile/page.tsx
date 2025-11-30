
import { redirect } from 'next/navigation';

export default function ProfilePage() {
  // Redirect to the user dashboard if someone lands on /user/profile
  redirect('/user/dashboard');
}
