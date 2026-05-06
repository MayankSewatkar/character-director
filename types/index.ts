export type VideoStatus = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';

export type AppStatus =
  | 'idle'
  | 'generating-prompt'
  | 'generating-video'
  | 'polling'
  | 'complete'
  | 'error';

export type VideoStyle =
  | 'Cinematic'
  | 'Action'
  | 'Horror'
  | 'Romance'
  | 'Sci-Fi'
  | 'Fantasy'
  | 'Anime'
  | 'Documentary';

export type CameraMotion =
  | 'Static'
  | 'Slow Pan Left'
  | 'Slow Pan Right'
  | 'Zoom In'
  | 'Zoom Out'
  | 'Tracking Shot'
  | 'Orbit'
  | 'Aerial Descent';

export type Duration = 5 | 10;

export interface GeneratePromptPayload {
  sceneDescription: string;
  style: VideoStyle;
  cameraMotion: CameraMotion;
  duration: Duration;
  hasImage: boolean;
}

export interface GenerateVideoPayload {
  characterImage: string | null;
  prompt: string;
  duration: Duration;
}

export interface VideoStatusResponse {
  status: VideoStatus;
  progress: number;
  videoUrl?: string;
  failure?: string;
}
