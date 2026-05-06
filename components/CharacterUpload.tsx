'use client';

import { useCallback, useRef, useState } from 'react';
import { Upload, X, CheckCircle2, ImageIcon } from 'lucide-react';

interface CharacterUploadProps {
  image: string | null;
  onImageChange: (dataUrl: string | null) => void;
}

export default function CharacterUpload({ image, onImageChange }: CharacterUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        const img = document.createElement('img');
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX = 1024;
          let { width, height } = img;
          if (width > MAX || height > MAX) {
            if (width > height) {
              height = Math.round((height * MAX) / width);
              width = MAX;
            } else {
              width = Math.round((width * MAX) / height);
              height = MAX;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, width, height);
          onImageChange(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    },
    [onImageChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Character Image
        </span>
        <span className="text-xs text-gray-600 normal-case">
          · for consistency
        </span>
      </div>

      {image ? (
        <div className="relative rounded-xl overflow-hidden border border-purple-500/30 group cursor-pointer animate-fade-in">
          <img src={image} alt="Character" className="w-full h-52 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center">
            <button
              onClick={() => onImageChange(null)}
              className="bg-red-500/90 hover:bg-red-500 text-white p-2.5 rounded-full transition-all duration-150 hover:scale-110 shadow-lg"
            >
              <X size={16} />
            </button>
          </div>
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">
            <CheckCircle2 size={11} />
            Character loaded
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
            transition-all duration-200 group overflow-hidden
            ${
              isDragging
                ? 'border-purple-400 bg-purple-500/10'
                : 'border-gray-700/60 hover:border-purple-500/50 hover:bg-purple-500/5'
            }
          `}
        >
          <div
            className={`
              absolute inset-0 bg-shimmer-gradient bg-[length:200%_100%]
              ${isDragging ? 'animate-shimmer opacity-100' : 'opacity-0'}
              transition-opacity duration-300
            `}
          />
          <div className="relative flex flex-col items-center gap-3">
            <div
              className={`
                p-3.5 rounded-2xl transition-all duration-200
                ${isDragging ? 'bg-purple-500/20 scale-110' : 'bg-gray-800/80 group-hover:bg-purple-500/10'}
              `}
            >
              {isDragging ? (
                <ImageIcon size={26} className="text-purple-400" />
              ) : (
                <Upload size={26} className="text-gray-500 group-hover:text-purple-400 transition-colors" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">
                {isDragging ? 'Drop it!' : 'Drop your character image'}
              </p>
              <p className="text-xs text-gray-600 mt-1">or click to browse · PNG / JPG / WEBP</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processFile(file);
            }}
            className="hidden"
          />
        </div>
      )}
    </div>
  );
}
