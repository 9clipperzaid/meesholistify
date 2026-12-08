'use client';

import { useRef, useState, type DragEvent } from 'react';
import { UploadIcon } from '@/components/Icons';

export function Dropzone({
  title,
  hint,
  activeText,
  compact,
  disabled,
  onFiles,
}: {
  title: string;
  hint: string;
  activeText: string;
  compact?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onFiles(files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <input
        ref={input}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-center transition focus-ring disabled:cursor-wait disabled:opacity-60 ${
          compact ? 'px-4 py-4' : 'px-6 py-12'
        } ${
          over
            ? 'border-accent bg-accent/5'
            : 'border-black/15 bg-neutral-50 hover:border-accent/60 hover:bg-accent/[0.03] dark:border-white/15 dark:bg-neutral-800/50'
        }`}
      >
        <span className={`grid place-items-center rounded-full bg-accent/10 text-accent ${compact ? 'h-9 w-9' : 'h-14 w-14'}`}>
          <UploadIcon width={compact ? 18 : 26} height={compact ? 18 : 26} />
        </span>
        <span className={`font-semibold ${compact ? 'text-sm' : 'text-lg'}`}>{over ? activeText : title}</span>
        {!compact && <span className="max-w-md text-sm text-neutral-500 dark:text-neutral-400">{hint}</span>}
      </button>
    </div>
  );
}
