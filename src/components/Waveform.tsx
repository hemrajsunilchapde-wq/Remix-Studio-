import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface WaveformProps {
  buffer: AudioBuffer | null;
  color?: string;
  height?: number;
}

export const Waveform: React.FC<WaveformProps> = ({ buffer, color = '#4f46e5', height = 60 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!containerRef.current || !buffer) return;

    wavesurferRef.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor: color,
      progressColor: '#312e81',
      cursorColor: 'transparent',
      barWidth: 2,
      barRadius: 3,
      height: height,
      normalize: true,
      interact: false,
    });

    wavesurferRef.current.loadDecodedBuffer(buffer);

    return () => {
      wavesurferRef.current?.destroy();
    };
  }, [buffer, color, height]);

  return <div ref={containerRef} className="w-full opacity-60" />;
};
