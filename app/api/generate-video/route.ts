import { NextRequest, NextResponse } from 'next/server';
import { createImageToVideo, createTextToVideo } from '@/lib/runway';
import type { GenerateVideoPayload } from '@/types';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body: GenerateVideoPayload = await req.json();
    const { characterImage, prompt, duration } = body;

    if (!prompt?.trim()) {
      return NextResponse.json({ error: 'Prompt is required.' }, { status: 400 });
    }

    let task: { id: string };

    if (characterImage) {
      task = await createImageToVideo(characterImage, prompt, duration ?? 5);
    } else {
      task = await createTextToVideo(prompt, duration ?? 5);
    }

    return NextResponse.json({ taskId: task.id });
  } catch (error) {
    console.error('[generate-video]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to start video generation.' },
      { status: 500 }
    );
  }
}
