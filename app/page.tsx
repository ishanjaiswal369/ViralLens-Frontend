// This file is the address "/". We just send people on to the chat.
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/chat');
}
