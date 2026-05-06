import { NextRequest, NextResponse } from 'next/server';
import { getAnthropicClient, VIDEO_DIRECTOR_SYSTEM_PROMPT } from '@/lib/anthropic';
import type { GeneratePromptPayload } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body: GeneratePromptPayload = await req.json();
    const { sceneDescription, style, cameraMotion, duration, hasImage } = body;

    if (!sceneDescription?.trim()) {
      return NextResponse.json({ error: 'Scene description is required.' }, { status: 400 });
    }

    const anthropic = getAnthropicClient();

    const userMessage = `Character source: ${hasImage ? 'Image provided by user (keep character visuals consistent with image)' : 'No image — generate character appearance from scene context'}
Scene: ${sceneDescription}
Visual style: ${style}
Camera motion: ${cameraMotion}
Video duration: ${duration} seconds

Write the Runway Gen-3 video prompt now.`;

    const message = await anthropic.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 350,
      system: [
        {
          type: 'text',
          text: VIDEO_DIRECTOR_SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: userMessage }],
    });

    const prompt = (message.content[0] as { type: string; text: string }).text.trim();

    return NextResponse.json({ prompt });
  } catch (error) {
    console.error('[generate-prompt]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate prompt.' },
      { status: 500 }
    );
  }
}
