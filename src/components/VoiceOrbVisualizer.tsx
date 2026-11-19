import React from 'react';

export type VoiceStatus =
  | 'idle'
  | 'connecting'
  | 'reconnecting'
  | 'listening'
  | 'speaking'
  | 'muted'
  | 'error';

interface VoiceOrbVisualizerProps {
  status: VoiceStatus;
  inputLevel: number;
  outputLevel: number;
  assistantName: string;
  activeLanguageLabel: string;
}

const BAR_COUNT = 24;

export const VoiceOrbVisualizer: React.FC<VoiceOrbVisualizerProps> = ({
  status,
  inputLevel,
  outputLevel,
  assistantName,
  activeLanguageLabel,
}) => {
  const activeLevel =
    status === 'speaking'
      ? Math.max(0.18, outputLevel)
      : status === 'listening'
        ? Math.max(0.08, inputLevel)
        : status === 'connecting' || status === 'reconnecting'
          ? 0.14
          : 0.04;

  const statusText: Record<VoiceStatus, string> = {
    idle: 'Ready for conversation',
    connecting: 'Connecting to live voice…',
    reconnecting: 'Reconnecting live voice…',
    listening: 'Listening to you',
    speaking: `${assistantName} is speaking`,
    muted: 'Microphone muted',
    error: 'Connection interrupted',
  };

  return (
    <div className="flex items-center justify-between gap-4 py-4 px-5 bg-[#FAF7F2] border border-[#1C1917]/10 rounded-xl">
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          aria-hidden="true"
          className="relative w-10 h-10 rounded-full border border-[#8C6D46]/35 flex items-center justify-center shrink-0 bg-[#F3EEE5]"
        >
          <span
            className="block rounded-full bg-[#8C6D46] transition-transform duration-150 ease-out"
            style={{
              width: '14px',
              height: '14px',
              transform: `scale(${1 + activeLevel * 0.9})`,
              opacity: status === 'idle' ? 0.45 : status === 'muted' ? 0.35 : 0.9,
            }}
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-medium text-[#1C1917]">
            <span className="truncate">{assistantName}</span>
            <span aria-hidden="true" className="text-[#1C1917]/30">
              ·
            </span>
            <span className="text-xs font-normal text-[#665F58] whitespace-nowrap">
              {activeLanguageLabel}
            </span>
          </div>
          <p className="text-xs text-[#665F58] truncate">{statusText[status]}</p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="hidden sm:flex items-center gap-[3px] h-8 shrink-0"
      >
        {Array.from({ length: BAR_COUNT }).map((_, i) => {
          const centerDist = Math.abs(i - (BAR_COUNT - 1) / 2) / ((BAR_COUNT - 1) / 2);
          const envelope = 1 - centerDist * 0.72;
          const wave = Math.sin(i * 0.85 + activeLevel * 12) * 0.35 + 0.65;
          const scaleY = Math.max(0.14, Math.min(1, 0.14 + activeLevel * envelope * wave * 1.15));
          return (
            <span
              key={i}
              className="w-[2px] h-7 rounded-full bg-[#8C6D46] origin-center transition-transform duration-100 ease-out"
              style={{
                transform: `scaleY(${scaleY})`,
                opacity: status === 'idle' ? 0.25 : status === 'muted' ? 0.25 : 0.75,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
