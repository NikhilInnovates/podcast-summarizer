import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default async function HomePage() {
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-md text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Welcome to Podcast Summarizer
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Upload audio files and get AI-powered transcripts and summaries
        </p>
        
        {user ? (
          <Link
            href="/upload"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 text-lg font-medium"
          >
            Go to Upload
          </Link>
        ) : (
          <Link
            href="/auth"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 text-lg font-medium"
          >
            Get Started
          </Link>
        )}
      </div>
    </div>
  );
}