import { NextResponse } from 'next/server';
import { supabaseApi } from '../../../lib/supabaseApi';

export const config = {
  api: {
    bodyParser: false,
    bodySizeLimit: '10mb',
  },
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as Blob | null;
    const link = formData.get('link') as string | null;
    const userId = formData.get('user_id') as string;

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    console.log('Upload request received from user:', userId);
    console.log('File received:', file ? `Size: ${file.size}` : 'No file');
    console.log('Link received:', link || 'No link');

    let filename = '';
    let url = '';

    if (file) {
      filename = (file as any).name || `uploaded_file_${Date.now()}`;
      console.log('Processing file:', filename);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        let contentType = (file as any).type || '';
        if (!contentType) {
          const ext = filename.split('.').pop()?.toLowerCase();
          if (ext === 'mp3') contentType = 'audio/mpeg';
          if (ext === 'wav') contentType = 'audio/wav';
          if (ext === 'm4a') contentType = 'audio/mp4';
          if (ext === 'mp4') contentType = 'video/mp4';
        }

        console.log('Uploading with content type:', contentType);

        const { error: uploadError } = await supabaseApi.storage
          .from('uploads')
          .upload(filename, buffer, {
            cacheControl: '3600',
            upsert: false,
            contentType: contentType || 'application/octet-stream',
          });

        if (uploadError) {
          console.error('Storage upload error:', uploadError);
          return NextResponse.json({ error: uploadError.message }, { status: 500 });
        }

        const { data: publicUrlData } = supabaseApi.storage
          .from('uploads')
          .getPublicUrl(filename);

        if (!publicUrlData?.publicUrl) {
          console.error('Public URL error');
          return NextResponse.json({ error: 'Failed to get public URL' }, { status: 500 });
        }

        url = publicUrlData.publicUrl;
        console.log('File uploaded successfully. URL:', url);

      } catch (error) {
        console.error('File processing error:', error);
        return NextResponse.json({ error: 'File processing failed' }, { status: 500 });
      }
    } else if (link) {
      console.log('Processing link:', link);
      
      if (!isValidYoutubeUrl(link)) {
        return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
      }
      
      filename = `youtube_${Date.now()}`;
      url = link;
      console.log('Using YouTube link as URL:', url);
    } else {
      return NextResponse.json({ error: 'No file or link provided' }, { status: 400 });
    }

    const { data, error: dbError } = await supabaseApi
      .from('uploads')
      .insert([{ 
        user_id: userId,
        filename, 
        url,
        created_at: new Date().toISOString()
      }])
      .select();

    if (dbError) {
      console.error('DB insert error:', dbError);
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    console.log('Upload completed successfully');
    return NextResponse.json({ 
      success: true, 
      data 
    }, { status: 200 });

  } catch (err: any) {
    console.error('Unknown error:', err);
    return NextResponse.json({ 
      error: err.message || 'Internal server error' 
    }, { status: 500 });
  }
}

function isValidYoutubeUrl(url: string): boolean {
  const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
  return youtubeRegex.test(url);
}