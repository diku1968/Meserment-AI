import React, { useRef, useState } from 'react';
import { Upload, X, Maximize2, FileImage, AlertCircle } from 'lucide-react';
import type { UploadedImage } from '../types';

interface ImageUploadZoneProps {
  indexLabel: string;
  title: string;
  gujaratiSubtitle: string;
  helperText: string;
  image: UploadedImage | null;
  onImageChange: (image: UploadedImage | null) => void;
  onPreviewFull?: (image: UploadedImage) => void;
}

const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB
const MAX_DIMENSION = 2048;

async function processImageFile(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file (JPG, PNG, or WEBP).');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(
      `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB, which exceeds the 12 MB limit.`
    );
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Optimize oversized images while keeping blueprint lines crisp
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to decode image. Please try another file.'));
    el.src = rawDataUrl;
  });

  if (img.width <= MAX_DIMENSION && img.height <= MAX_DIMENSION && file.size <= 3.5 * 1024 * 1024) {
    return {
      name: file.name,
      mimeType: file.type === 'image/png' ? 'image/png' : 'image/jpeg',
      dataUrl: rawDataUrl,
      sizeBytes: file.size,
    };
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      name: file.name,
      mimeType: file.type || 'image/jpeg',
      dataUrl: rawDataUrl,
      sizeBytes: file.size,
    };
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const outputMime = file.type === 'image/png' && file.size < 4 * 1024 * 1024 ? 'image/png' : 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(outputMime, 0.88);
  const estimatedBytes = Math.round((compressedDataUrl.length * 3) / 4);

  return {
    name: file.name,
    mimeType: outputMime,
    dataUrl: compressedDataUrl,
    sizeBytes: estimatedBytes,
  };
}

export function ImageUploadZone({
  indexLabel,
  title,
  gujaratiSubtitle,
  helperText,
  image,
  onImageChange,
  onPreviewFull,
}: ImageUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setLocalError(null);
    setIsProcessing(true);
    try {
      const processed = await processImageFile(files[0]);
      onImageChange(processed);
    } catch (err: unknown) {
      setLocalError(err instanceof Error ? err.message : 'Failed to load image.');
    } finally {
      setIsProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-lg p-5 h-full">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="font-mono font-medium text-slate-700">{indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Mandatory</span>
            <span aria-hidden="true">·</span>
            <span>{gujaratiSubtitle}</span>
          </div>
          <h3 className="text-base font-semibold text-slate-900 leading-snug">{title}</h3>
        </div>
        {image && (
          <div className="flex items-center gap-1.5 shrink-0">
            {onPreviewFull && (
              <button
                type="button"
                onClick={() => onPreviewFull(image)}
                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                title="View full image"
                aria-label={`View full ${title}`}
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setLocalError(null);
                onImageChange(null);
              }}
              className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              title="Remove image"
              aria-label={`Remove ${title}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => void handleFiles(e.target.files)}
        className="hidden"
      />

      {image ? (
        <div className="flex flex-col flex-1">
          <div className="relative flex-1 min-h-[240px] max-h-[300px] bg-slate-100 rounded-md overflow-hidden border border-slate-200">
            <img
              src={image.dataUrl}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-slate-100"
            />
          </div>
          <div className="flex items-center justify-between gap-3 pt-3 mt-3 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex items-center gap-2 min-w-0">
              <FileImage className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-medium text-slate-700">{image.name}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-mono tabular-nums shrink-0 text-slate-500">
                {(image.sizeBytes / 1024).toFixed(0)} KB
              </span>
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-blue-700 hover:text-blue-800 font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              Replace
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex-1 min-h-[250px] flex flex-col items-center justify-center text-center px-6 py-8 rounded-md border border-dashed cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/60'
              : 'border-slate-300 bg-slate-50/70 hover:bg-slate-100/70 hover:border-slate-400'
          }`}
        >
          <div className="w-10 h-10 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-600 mb-3">
            <Upload className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-900 mb-1">
            {isProcessing ? 'Processing image...' : 'Drop image here or click to browse'}
          </p>
          <p className="text-xs text-slate-500 max-w-xs leading-relaxed mb-3">{helperText}</p>
          <span className="text-xs text-slate-400">JPG, PNG, WEBP · Max 12 MB</span>
        </div>
      )}

      {localError && (
        <div className="mt-3 flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{localError}</span>
        </div>
      )}
    </div>
  );
}
