'use client';

import { useState, useCallback } from 'react';
import { Clapperboard, Zap, Shield, Cpu } from 'lucide-react';
import CharacterUpload from '@/components/CharacterUpload';
import SceneForm from '@/components/SceneForm';
import VideoOutput from '@/components/VideoOutput';
import type { AppStatus, VideoStyle, CameraMotion, Duration } from '@/types';

const STEP_LABELS: Record<AppStatus, number> = {
  idle: 0,
  'generating-prompt': 1,
  'generating-video': 2,
  polling: 2,
  complete: 3,
  error: 0,
};

const STEPS = [
  { label: 'Setup', icon: '01' },
  { label: 'Prompt', icon: '02' },
  { label: 'Render', icon: '03' },
];

export default function HomePage() {
  // Inputs
  const [characterImage, setCharacterImage] = useState<string | null>(null);
  const [sceneDescription, setSceneDescription] = useState('');
  const [style, setStyle] = useState<VideoStyle>('Cinematic');
  const [cameraMotion, setCameraMotion] = useState<CameraMotion>('Static');
  const [duration, setDuration] = useState<Duration>(5);

  // State
  const [status, setStatus] = useState<AppStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pollVideoStatus = useCallback(async (taskId: string) => {
    setStatus('polling');
    const poll = async () => {
      try {
        const res = await fetch(`/api/video-status/${taskId}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error ?? 'Status check failed');

        if (data.status === 'SUCCEEDED') {
          setVideoUrl(data.videoUrl);
          setProgress(100);
          setStatus('complete');
        } else if (data.status === 'FAILED') {
          throw new Error(data.failure ?? 'Video generation failed');
        } else {
          setProgress(Math.round((data.progress ?? 0) * 100));
          setTimeout(poll, 5000);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Polling error');
        setStatus('error');
      }
    };
    await poll();
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!sceneDescription.trim() || status !== 'idle') return;

    setStatus('generating-prompt');
    setGeneratedPrompt(null);
    setVideoUrl(null);
    setError(null);
    setProgress(0);

    try {
      // Step 1: Claude generates the cinematic prompt
      const promptRes = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneDescription,
          style,
          cameraMotion,
          duration,
          hasImage: !!characterImage,
        }),
      });
      const promptData = await promptRes.json();
      if (!promptRes.ok) throw new Error(promptData.error ?? 'Prompt generation failed');

      setGeneratedPrompt(promptData.prompt);
      setStatus('generating-video');

      // Step 2: Send to Runway to create the video
      const videoRes = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterImage,
          prompt: promptData.prompt,
          duration,
        }),
      });
      const videoData = await videoRes.json();
      if (!videoRes.ok) throw new Error(videoData.error ?? 'Video creation failed');

      // Step 3: Poll until complete
      await pollVideoStatus(videoData.taskId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStatus('error');
    }
  }, [characterImage, sceneDescription, style, cameraMotion, duration, status, pollVideoStatus]);

  const handleReset = useCallback(() => {
    setStatus('idle');
    setGeneratedPrompt(null);
    setVideoUrl(null);
    setError(null);
    setProgress(0);
  }, []);

  const activeStep = STEP_LABELS[status];

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Hero glow */}
      <div className="fixed inset-0 bg-hero-glow pointer-events-none" />

      {/* Navbar */}
      <header className="relative z-10 border-b border-gray-800/50 backdrop-blur-md bg-bg-primary/80 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600">
              <Clapperboard size={16} className="text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">
              Director<span className="gradient-text">.AI</span>
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-5 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <Cpu size={12} className="text-purple-400" />
              Claude Opus
            </span>
            <span className="flex items-center gap-1.5">
              <Zap size={12} className="text-blue-400" />
              Runway Gen-3
            </span>
            <span className="flex items-center gap-1.5">
              <Shield size={12} className="text-emerald-400" />
              API Secured
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
        {/* Page title */}
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
            Turn your character into a
            <br />
            <span className="gradient-text">cinematic AI video</span>
          </h1>
          <p className="mt-3 text-gray-500 text-sm sm:text-base max-w-xl mx-auto">
            Claude writes the perfect Runway prompt. Runway Gen-3 renders your scene. You get the
            video.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-0 mb-10">
          {STEPS.map((step, i) => {
            const stepNum = i + 1;
            const isDone = activeStep > stepNum;
            const isActive = activeStep === stepNum;
            return (
              <div key={step.label} className="flex items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                      transition-all duration-300
                      ${isDone ? 'bg-green-500/20 border border-green-500/50 text-green-400' : ''}
                      ${isActive ? 'bg-purple-500/20 border border-purple-500 text-purple-300 shadow-lg shadow-purple-500/20' : ''}
                      ${!isDone && !isActive ? 'bg-gray-800/60 border border-gray-700/50 text-gray-600' : ''}
                    `}
                  >
                    {isDone ? '✓' : step.icon}
                  </div>
                  <span
                    className={`text-xs font-medium transition-colors duration-300 ${
                      isActive ? 'text-purple-300' : isDone ? 'text-green-400' : 'text-gray-600'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`
                      w-16 sm:w-24 h-px mx-2 mb-5 transition-all duration-500
                      ${activeStep > stepNum ? 'bg-green-500/40' : 'bg-gray-800'}
                    `}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Main Content — Two Column */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left Panel — Input */}
          <div className="glass-card rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-800/60">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-widest">
                Your Character
              </h2>
            </div>

            <CharacterUpload image={characterImage} onImageChange={setCharacterImage} />

            <div className="border-t border-gray-800/60 pt-5">
              <div className="flex items-center gap-2 pb-4">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-widest">
                  Scene Details
                </h2>
              </div>
              <SceneForm
                sceneDescription={sceneDescription}
                style={style}
                cameraMotion={cameraMotion}
                duration={duration}
                status={status}
                onSceneChange={setSceneDescription}
                onStyleChange={setStyle}
                onCameraMotionChange={setCameraMotion}
                onDurationChange={setDuration}
                onGenerate={handleGenerate}
              />
            </div>
          </div>

          {/* Right Panel — Output */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 pb-5 border-b border-gray-800/60">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-widest">
                Generated Video
              </h2>
            </div>
            <div className="pt-5">
              <VideoOutput
                status={status}
                progress={progress}
                generatedPrompt={generatedPrompt}
                videoUrl={videoUrl}
                error={error}
                onReset={handleReset}
              />
            </div>
          </div>
        </div>

        {/* Footer hint */}
        <p className="text-center text-xs text-gray-700 mt-10">
          Powered by{' '}
          <span className="text-purple-600">Claude Opus</span>
          {' · '}
          <span className="text-blue-600">Runway Gen-3 Alpha Turbo</span>
          {' · '}
          <span className="text-gray-600">director.ai</span>
        </p>
      </main>
    </div>
  );
}
