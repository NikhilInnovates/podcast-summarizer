import { NextResponse } from 'next/server';
import { supabaseApi } from '../../../lib/supabaseApi';

export const config = {
  api: {
    bodyParser: false,
    bodySizeLimit: '25mb',
  },
};

const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const upload_id = formData.get('upload_id') as string;
    const audio_url = formData.get('audio_url') as string;

    console.log('Transcribe request received');
    console.log('Upload ID:', upload_id);
    console.log('Audio URL:', audio_url);

    if (!upload_id || !audio_url) {
      return NextResponse.json({ error: "Missing upload_id or audio_url" }, { status: 400 });
    }

    let transcriptText = '';

    // Handle YouTube URLs differently
    if (isYouTubeUrl(audio_url)) {
      const videoId = extractYouTubeVideoId(audio_url);
      if (!videoId) {
        return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
      }

      console.log('Processing YouTube video:', videoId);
      
      // Try to get transcript from YouTube directly
      try {
        transcriptText = await getYouTubeTranscript(videoId);
        console.log('YouTube transcript obtained successfully');
      } catch (youtubeError) {
        console.log('YouTube transcript not available, falling back to AssemblyAI');
        transcriptText = await transcribeWithAssemblyAI(audio_url);
      }
    } else {
      transcriptText = await transcribeWithAssemblyAI(audio_url);
    }

    // Save transcript to transcriptions table
    const { data, error } = await supabaseApi
      .from('transcriptions')
      .insert([{ 
        upload_id, 
        text: transcriptText,
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) {
      console.error('DB insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      transcript: transcriptText,
      transcription_id: data[0]?.id
    }, { status: 200 });

  } catch (err: any) {
    console.error('Transcribe error:', err);
    return NextResponse.json({ 
      error: err.message ?? 'Internal server error' 
    }, { status: 500 });
  }
}

function isYouTubeUrl(url: string): boolean {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

function extractYouTubeVideoId(url: string): string | null {
  const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

async function getYouTubeTranscript(videoId: string): Promise<string> {
  try {
    throw new Error('YouTube transcript implementation needed');
  } catch (error) {
    console.log('YouTube transcript fetch failed, using AssemblyAI fallback');
    throw error;
  }
}

async function transcribeWithAssemblyAI(audio_url: string): Promise<string> {
  if (!ASSEMBLYAI_API_KEY) {
    throw new Error("AssemblyAI API key not configured");
  }

  console.log('Transcribing with AssemblyAI:', audio_url);

  const transcriptRes = await fetch('https://api.assemblyai.com/v2/transcript', {
    method: 'POST',
    headers: {
      'authorization': ASSEMBLYAI_API_KEY,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      audio_url,
      language_code: 'en',
      punctuate: true,
      format_text: true,
    }),
  });

  if (!transcriptRes.ok) {
    const errorData = await transcriptRes.text();
    throw new Error(`AssemblyAI API error: ${errorData}`);
  }

  const transcriptJob = await transcriptRes.json();
  
  if (!transcriptJob.id) {
    throw new Error('Failed to create transcription job');
  }

  console.log('Transcript job created:', transcriptJob.id);

  let status = transcriptJob.status;
  let attempts = 0;
  const maxAttempts = 30;

  while (attempts < maxAttempts && (status === 'queued' || status === 'processing')) {
    attempts++;
    console.log(`Polling attempt ${attempts}, status: ${status}`);
    
    await new Promise((resolve) => setTimeout(resolve, 5000));
    
    const statusRes = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptJob.id}`, {
      method: 'GET',
      headers: { 
        'authorization': ASSEMBLYAI_API_KEY,
        'content-type': 'application/json'
      }
    });

    if (!statusRes.ok) {
      continue;
    }

    const statusData = await statusRes.json();
    status = statusData.status;
    
    if (status === 'completed') {
      return statusData.text;
    } else if (status === 'error') {
      throw new Error(`AssemblyAI transcription failed: ${JSON.stringify(statusData)}`);
    }
  }

  throw new Error('Transcription timed out');
}