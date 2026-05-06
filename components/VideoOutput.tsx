'use client';

import { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Film,
  Loader2,
  AlertCircle,
  Sparkles,
  Play,
} from 'lucide-react';
import type { AppStatus } from '@/types';

interface VideoOutputProps {
  status: AppStatus;
  progress: number;
  generatedPrompt: string | null;
  videoUrl: string | null;
  error: string | null;
  onReset: () => void;
}

export default function VideoOutput({
  status,
  progress,
  generatedPrompt,
  videoUrl,
  error,
  onReset,
}: VideoOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!generatedPrompt) return;
    await navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = `director-ai-${Date.now()}.mp4`;
    a.click();
  };

  if (status === 'idle') {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center py-16 gap-4 animate-fade-in">
        <div className="p-5 rounded-3xl bg-gray-800/40 border border-gray-700/30">
          <Film size={36} className="text-gray-600" />
        </div>
        <div>
          <p className="text-gray-400 font-medium">Your video will appear here</p>
          <p className="text-gray-600 text-sm mt-1">
            Upload a character, describe your scene, and hit Generate
          </p>
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-2">
          {['Cinematic slow motion', 'Epic aerial shot', 'Dramatic close-up'].map((hint) => (
            <span key={hint} className="text-xs text-gray-600 border border-gray-800 px-2.5 py-1 rounded-full">
              {hint}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center py-16 gap-4 animate-fade-in">
        <div className="p-5 rounded-3xl bg-red-500/10 border border-red-500/20">
          <AlertCircle size={36} className="text-red-400" />
        </div>
        <div>
          <p className="text-red-400 font-medium">Something went wrong</p>
          <p className="text-gray-500 text-sm mt-1 max-w-xs">{error}</p>
        </div>
        <button
          onClick={onReset}
          className="mt-2 px-5 py-2 rounded-xl border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Generated Prompt Card */}
      {(generatedPrompt || status === 'generating-prompt') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-purple-400" />
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                Claude&apos;s Prompt
              </span>
            </div>
            {generatedPrompt && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-green-400" />
                    <span className="text-green-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    Copy
                  </>
                )}
              </button>
            )}
          </div>

          <div className="relative rounded-xl border border-purple-500/20 bg-purple-500/5 p-4 min-h-[80px]">
            {generatedPrompt ? (
              <p className="text-sm text-gray-300 leading-relaxed">{generatedPrompt}</p>
            ) : (
              <div className="space-y-2">
                {[100, 90, 75].map((w, i) => (
                  <div
                    key={i}
                    className="h-3 bg-gray-700/60 rounded animate-pulse"
                    style={{ width: `${w}%` }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Video Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Film size={13} className="text-blue-400" />
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Generated Video
          </span>
        </div>

        {/* Complete */}
        {status === 'complete' && videoUrl && (
          <div className="space-y-3 animate-fade-in">
            <div className="relative rounded-xl overflow-hidden border border-blue-500/20 bg-black animate-pulse-glow">
              <video
                src={videoUrl}
                controls
                autoPlay
                loop
                className="w-full aspect-video"
                poster=""
              />
            </div>
            <button
              onClick={handleDownload}
              className="
                w-full flex items-center justify-center gap-2 py-3 rounded-xl
                border border-gray-700/60 text-gray-300 text-sm font-medium
                hover:border-blue-500/40 hover:text-blue-300 hover:bg-blue-500/5
                transition-all duration-150 active:scale-[0.98]
              "
            >
              <Download size={15} />
              Download Video
            </button>
          </div>
        )}

        {/* Loading / Polling */}
        {(status === 'generating-video' || status === 'polling' || status === 'generating-prompt') && (
          <div className="rounded-xl border border-gray-700/40 bg-bg-card overflow-hidden">
            {/* Placeholder thumbnail */}
            <div className="aspect-video bg-gradient-to-br from-gray-900 via-bg-surface to-gray-900 flex flex-col items-center justify-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-purple-500/30 flex items-center justify-center">
                  {status === 'polling' && progress > 0 ? (
                    <span className="text-xl font-bold text-purple-300">
                      {Math.round(progress)}%
                    </span>
                  ) : (
                    <Loader2 size={28} className="text-purple-400 animate-spin" />
                  )}
                </div>
                <div
                  className="absolute inset-0 rounded-full border-2 border-purple-500 border-t-transparent animate-spin-slow"
                  style={{ animationDuration: '2s' }}
                />
              </div>
              <div className="text-center px-6">
                <p className="text-sm font-medium text-gray-300">
                  {status === 'generating-prompt' && 'Writing your cinematic prompt...'}
                  {status === 'generating-video' && 'Sending to Runway Gen-3...'}
                  {status === 'polling' && 'Generating your video...'}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {status === 'polling'
                    ? 'This usually takes 30–90 seconds'
                    : 'Almost ready...'}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            {status === 'polling' && (
              <div className="h-1 bg-gray-800">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-blue-500 transition-all duration-1000"
                  style={{ width: `${Math.max(progress, 3)}%` }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reset button */}
      {status === 'complete' && (
        <button
          onClick={onReset}
          className="w-full py-2.5 rounded-xl border border-gray-700/40 text-gray-500 text-sm hover:text-gray-300 hover:border-gray-600 transition-all duration-150 flex items-center justify-center gap-2"
        >
          <Play size={13} />
          Generate Another
        </button>
      )}
    </div>
  );
}
