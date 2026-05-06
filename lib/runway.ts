const RUNWAY_API_BASE = 'https://api.dev.runwayml.com/v1';
const RUNWAY_VERSION = '2024-11-06';

function runwayHeaders(): HeadersInit {
  const key = process.env.RUNWAY_API_KEY;
  if (!key) throw new Error('RUNWAY_API_KEY is not set in environment variables.');
  return {
    Authorization: `Bearer ${key}`,
    'X-Runway-Version': RUNWAY_VERSION,
    'Content-Type': 'application/json',
  };
}

export async function createImageToVideo(
  promptImage: string,
  promptText: string,
  duration: 5 | 10 = 5
): Promise<{ id: string }> {
  const res = await fetch(`${RUNWAY_API_BASE}/image_to_video`, {
    method: 'POST',
    headers: runwayHeaders(),
    body: JSON.stringify({
      model: 'gen3a_turbo',
      promptImage,
      promptText,
      duration,
      ratio: '1280:768',
      watermark: false,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Runway error (${res.status}): ${body}`);
  }

  return res.json();
}

export async function createTextToVideo(
  promptText: string,
  duration: 5 | 10 = 5
): Promise<{ id: string }> {
  const res = await fetch(`${RUNWAY_API_BASE}/text_to_video`, {
    method: 'POST',
    headers: runwayHeaders(),
    body: JSON.stringify({
      model: 'gen3a_turbo',
      promptText,
      duration,
      ratio: '1280:768',
      watermark: false,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Runway error (${res.status}): ${body}`);
  }

  return res.json();
}

export async function getTask(taskId: string): Promise<{
  id: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  progress: number;
  output?: string[];
  failure?: string;
  failureCode?: string;
}> {
  const headers = runwayHeaders();
  // GET requests don't need Content-Type
  delete (headers as Record<string, string>)['Content-Type'];

  const res = await fetch(`${RUNWAY_API_BASE}/tasks/${taskId}`, { headers });

  if (!res.ok) {
    throw new Error(`Runway task fetch failed (${res.status})`);
  }

  return res.json();
}
