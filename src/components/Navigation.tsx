'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function Navigation() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  // Don't show navigation on auth page - moved AFTER hooks
  if (pathname === '/auth') {
    return null;
  }

  return (
    <nav className="bg-blue-600 shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-white">Podcast Summarizer</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-white">Hello, {user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100 font-medium"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => router.push('/auth')}
                className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100 font-medium"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}