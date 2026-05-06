import { NextRequest, NextResponse } from 'next/server';
import { getTask } from '@/lib/runway';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const { taskId } = await params;

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required.' }, { status: 400 });
    }

    const task = await getTask(taskId);

    return NextResponse.json({
      status: task.status,
      progress: task.progress ?? 0,
      videoUrl: task.output?.[0],
      failure: task.failure,
    });
  } catch (error) {
    console.error('[video-status]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to check video status.' },
      { status: 500 }
    );
  }
}
