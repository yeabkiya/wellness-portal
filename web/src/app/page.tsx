import { redirect } from 'next/navigation';

// The home page just sends visitors to the login page for now
export default function Home() {
  redirect('/login');
}