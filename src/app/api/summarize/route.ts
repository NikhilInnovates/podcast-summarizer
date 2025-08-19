import { NextResponse } from 'next/server';
import { supabaseApi } from '../../../lib/supabaseApi';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
  try {
    const { transcript, transcription_id } = await req.json();

    if (!transcript || !transcription_id) {
      return NextResponse.json({ error: "Missing transcript or transcription_id" }, { status: 400 });
    }

    console.log('Starting summarization for transcription:', transcription_id);
    console.log('Transcript length:', transcript.length, 'characters');

    let summary = '';

    // Try Gemini first (free)
    try {
      summary = await summarizeWithGemini(transcript);
    } catch (geminiError) {
      console.log('Gemini failed, trying OpenAI...');
      try {
        summary = await summarizeWithOpenAI(transcript);
      } catch (openaiError) {
        console.log('Both APIs failed, using free fallback...');
        summary = await summarizeWithFreeAI(transcript);
      }
    }

    console.log('Summary generated successfully');

    // Save summary to summaries table
    const { data, error } = await supabaseApi
      .from('summaries')
      .insert([{
        transcription_id,
        summary_text: summary,
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) {
      console.error('DB insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      summary: summary,
      summary_id: data[0]?.id
    }, { status: 200 });

  } catch (err: any) {
    console.error('Summarization error:', err);
    return NextResponse.json({ error: err.message ?? 'Internal server error' }, { status: 500 });
  }
}

async function summarizeWithGemini(transcript: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key not configured");
  }

  const prompt = `Please analyze this transcript and provide a comprehensive summary with key takeaways and main points. Be concise but thorough:\n\n${transcript.substring(0, 12000)}`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      }
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`Gemini API error: ${errorData}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No summary generated';
}

async function summarizeWithOpenAI(transcript: string): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  const prompt = `Please analyze this transcript and provide a comprehensive summary:\n\n${transcript.substring(0, 8000)}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error('OpenAI API failed');
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || 'No summary generated';
}

async function summarizeWithFreeAI(transcript: string): Promise<string> {
  const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 10);
  
  if (sentences.length <= 3) {
    return transcript;
  }

  const summarySentences = [
    sentences[0],
    sentences[Math.floor(sentences.length / 2)],
    sentences[sentences.length - 1]
  ];

  return `Summary:\n${summarySentences.map(s => `• ${s.trim()}`).join('\n')}\n\n[Basic summary - add API keys for AI-powered summaries]`;
}