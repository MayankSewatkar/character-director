'use client';

import { Clapperboard, Loader2, Sparkles } from 'lucide-react';
import type { VideoStyle, CameraMotion, Duration, AppStatus } from '@/types';

const STYLES: VideoStyle[] = [
  'Cinematic',
  'Action',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Fantasy',
  'Anime',
  'Documentary',
];

const CAMERA_MOTIONS: CameraMotion[] = [
  'Static',
  'Slow Pan Left',
  'Slow Pan Right',
  'Zoom In',
  'Zoom Out',
  'Tracking Shot',
  'Orbit',
  'Aerial Descent',
];

const STYLE_COLORS: Record<VideoStyle, string> = {
  Cinematic: 'hover:border-purple-500/60 hover:bg-purple-500/10 data-[active=true]:border-purple-500 data-[active=true]:bg-purple-500/15 data-[active=true]:text-purple-300',
  Action: 'hover:border-orange-500/60 hover:bg-orange-500/10 data-[active=true]:border-orange-500 data-[active=true]:bg-orange-500/15 data-[active=true]:text-orange-300',
  Horror: 'hover:border-red-500/60 hover:bg-red-500/10 data-[active=true]:border-red-500 data-[active=true]:bg-red-500/15 data-[active=true]:text-red-300',
  Romance: 'hover:border-pink-500/60 hover:bg-pink-500/10 data-[active=true]:border-pink-500 data-[active=true]:bg-pink-500/15 data-[active=true]:text-pink-300',
  'Sci-Fi': 'hover:border-cyan-500/60 hover:bg-cyan-500/10 data-[active=true]:border-cyan-500 data-[active=true]:bg-cyan-500/15 data-[active=true]:text-cyan-300',
  Fantasy: 'hover:border-emerald-500/60 hover:bg-emerald-500/10 data-[active=true]:border-emerald-500 data-[active=true]:bg-emerald-500/15 data-[active=true]:text-emerald-300',
  Anime: 'hover:border-yellow-500/60 hover:bg-yellow-500/10 data-[active=true]:border-yellow-500 data-[active=true]:bg-yellow-500/15 data-[active=true]:text-yellow-300',
  Documentary: 'hover:border-blue-500/60 hover:bg-blue-500/10 data-[active=true]:border-blue-500 data-[active=true]:bg-blue-500/15 data-[active=true]:text-blue-300',
};

interface SceneFormProps {
  sceneDescription: string;
  style: VideoStyle;
  cameraMotion: CameraMotion;
  duration: Duration;
  status: AppStatus;
  onSceneChange: (v: string) => void;
  onStyleChange: (v: VideoStyle) => void;
  onCameraMotionChange: (v: CameraMotion) => void;
  onDurationChange: (v: Duration) => void;
  onGenerate: () => void;
}

const isLoading = (s: AppStatus) =>
  s === 'generating-prompt' || s === 'generating-video' || s === 'polling';

export default function SceneForm({
  sceneDescription,
  style,
  cameraMotion,
  duration,
  status,
  onSceneChange,
  onStyleChange,
  onCameraMotionChange,
  onDurationChange,
  onGenerate,
}: SceneFormProps) {
  const loading = isLoading(status);

  return (
    <div className="space-y-5">
      {/* Scene Description */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Scene Description
        </label>
        <textarea
          value={sceneDescription}
          onChange={(e) => onSceneChange(e.target.value)}
          placeholder="e.g. My character walks out of a burning building in slow motion, debris flying around them, backlit by orange flames..."
          rows={4}
          disabled={loading}
          className="
            w-full bg-bg-card border border-gray-700/60 rounded-xl px-4 py-3
            text-sm text-gray-200 placeholder-gray-600
            focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30
            resize-none transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        />
      </div>

      {/* Style Pills */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Visual Style
        </label>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button
              key={s}
              data-active={style === s}
              onClick={() => onStyleChange(s)}
              disabled={loading}
              className={`
                px-3 py-1.5 rounded-lg border border-gray-700/50 text-xs font-medium
                text-gray-400 transition-all duration-150 cursor-pointer
                disabled:opacity-40 disabled:cursor-not-allowed
                ${STYLE_COLORS[s]}
              `}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Camera Motion */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Camera Motion
        </label>
        <select
          value={cameraMotion}
          onChange={(e) => onCameraMotionChange(e.target.value as CameraMotion)}
          disabled={loading}
          className="
            w-full bg-bg-card border border-gray-700/60 rounded-xl px-4 py-2.5
            text-sm text-gray-200
            focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30
            transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            appearance-none cursor-pointer
          "
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
        >
          {CAMERA_MOTIONS.map((m) => (
            <option key={m} value={m} className="bg-bg-card">
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Duration Toggle */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Duration
        </label>
        <div className="flex gap-2">
          {([5, 10] as Duration[]).map((d) => (
            <button
              key={d}
              onClick={() => onDurationChange(d)}
              disabled={loading}
              className={`
                flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150
                disabled:opacity-40 disabled:cursor-not-allowed
                ${
                  duration === d
                    ? 'border-purple-500 bg-purple-500/15 text-purple-300'
                    : 'border-gray-700/50 text-gray-400 hover:border-purple-500/40 hover:text-gray-300'
                }
              `}
            >
              {d}s
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={onGenerate}
        disabled={loading || !sceneDescription.trim()}
        className="
          w-full py-3.5 rounded-xl font-semibold text-sm
          bg-gradient-to-r from-purple-600 to-blue-600
          hover:from-purple-500 hover:to-blue-500
          disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500
          text-white transition-all duration-200
          shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40
          disabled:shadow-none disabled:cursor-not-allowed
          flex items-center justify-center gap-2.5
          active:scale-[0.98]
        "
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {status === 'generating-prompt' && 'Writing cinematic prompt...'}
            {status === 'generating-video' && 'Sending to Runway...'}
            {status === 'polling' && 'Generating your video...'}
          </>
        ) : (
          <>
            <Clapperboard size={16} />
            Generate Video
            <Sparkles size={14} className="text-purple-300" />
          </>
        )}
      </button>
    </div>
  );
}
