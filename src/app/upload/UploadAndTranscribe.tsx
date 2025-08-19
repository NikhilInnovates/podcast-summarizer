'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function UploadAndTranscribe() {
  const [file, setFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [uploadResult, setUploadResult] = useState('');
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'file' | 'youtube'>('file');
  const [userId, setUserId] = useState<string>('');

  // Get current user
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    getUser();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
      setUploadResult('');
      setTranscript('');
      setSummary('');
    }
  };

  const handleYoutubeUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setYoutubeUrl(event.target.value);
    setUploadResult('');
    setTranscript('');
    setSummary('');
  };

  const handleUpload = async () => {
    if (!userId) {
      alert('Please sign in to upload files');
      return;
    }

    if (mode === 'file' && !file) {
      alert('Please select a file!');
      return;
    }
    
    if (mode === 'youtube') {
      alert('YouTube support is coming soon! For now, please download the audio and upload it as a file.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setUploadResult('');
    setTranscript('');
    setSummary('');

    try {
      const formData = new FormData();
      
      if (mode === 'file' && file) {
        formData.append('file', file);
      }
      
      formData.append('user_id', userId);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();

      if (data.error || !data.data || !data.data.length) {
        setUploadResult('Upload failed: ' + (data.error || 'No data'));
        setLoading(false);
        return;
      }

      const { id: uploadId, url: audioUrl } = data.data[0];
      setUploadResult('Upload successful!');
      await handleTranscribe(uploadId, audioUrl);
    } catch (err: any) {
      setUploadResult('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTranscribe = async (uploadId: string, audioUrl: string) => {
    setTranscript('');
    setSummary('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('upload_id', uploadId);
      formData.append('audio_url', audioUrl);

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (data.success && data.transcript) {
        setTranscript(data.transcript);
        // After transcription, automatically generate summary
        await handleSummarize(data.transcript, data.transcription_id);
      } else {
        setUploadResult('Transcription failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      setUploadResult('Transcription error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSummarize = async (transcript: string, transcriptionId: string) => {
    try {
      setUploadResult('Generating AI summary...');

      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcript: transcript,
          transcription_id: transcriptionId
        }),
      });

      const data = await response.json();

      if (data.success && data.summary) {
        setUploadResult('Summary generated successfully!');
        setSummary(data.summary);
      } else {
        setUploadResult('Summary failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      setUploadResult('Summary error: ' + err.message);
    }
  };

  // Reset file input when switching modes
  const handleModeChange = (newMode: 'file' | 'youtube') => {
    setMode(newMode);
    if (newMode === 'youtube') {
      setFile(null);
    } else {
      setYoutubeUrl('');
    }
    setUploadResult('');
    setTranscript('');
    setSummary('');
  };

  return (
    <div className="max-w-4xl mx-auto mt-12 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-6 text-center">Podcast Summarizer</h2>

      {/* Mode Selector */}
      <div className="flex mb-4">
        <button
          onClick={() => handleModeChange('file')}
          className={`flex-1 py-2 px-4 rounded-l ${
            mode === 'file' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700'
          }`}
        >
          File Upload
        </button>
        <button
          onClick={() => handleModeChange('youtube')}
          className={`flex-1 py-2 px-4 rounded-r ${
            mode === 'youtube' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700'
          }`}
        >
          YouTube URL
        </button>
      </div>

      {mode === 'file' ? (
        <div className="mb-4">
          <input
            type="file"
            accept="audio/*,video/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
          />
          {file && (
            <p className="mt-2 text-sm text-gray-600">
              Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
        </div>
      ) : (
        <input
          type="url"
          placeholder="https://www.youtube.com/watch?v=..."
          value={youtubeUrl}
          onChange={handleYoutubeUrlChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
        />
      )}

      <button
        onClick={handleUpload}
        disabled={loading || (mode === 'file' ? !file : !youtubeUrl)}
        className={`w-full py-2 rounded ${
          loading || (mode === 'file' ? !file : !youtubeUrl)
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        } font-semibold transition-colors duration-200`}
      >
        {loading ? 'Processing...' : 'Upload, Transcribe & Summarize'}
      </button>

      {uploadResult && (
        <p
          className={`mt-4 text-center ${
            uploadResult.startsWith('Upload successful') || uploadResult.startsWith('Summary generated')
              ? 'text-green-600'
              : 'text-red-600'
          }`}
        >
          {uploadResult}
        </p>
      )}

      {loading && (
        <div className="flex justify-center mt-4">
          <svg
            className="animate-spin h-8 w-8 text-blue-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      )}

      {transcript && (
        <div className="mt-6 bg-gray-100 p-4 rounded">
          <h3 className="text-xl font-medium mb-2">Full Transcript</h3>
          <pre className="whitespace-pre-wrap text-gray-800 max-h-96 overflow-y-auto">{transcript}</pre>
        </div>
      )}

      {summary && (
        <div className="mt-6 bg-green-50 p-4 rounded border border-green-200">
          <h3 className="text-xl font-medium mb-2 text-green-800">AI Summary</h3>
          <pre className="whitespace-pre-wrap text-green-900">{summary}</pre>
        </div>
      )}
    </div>
  );
}