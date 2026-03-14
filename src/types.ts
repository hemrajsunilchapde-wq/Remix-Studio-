export interface AudioTrack {
  id: string;
  name: string;
  file: File;
  buffer: AudioBuffer;
  bpm: number;
  key: string;
  type: 'vocal' | 'beat';
}

export type RemixStyle = 'dj' | 'lofi' | 'phonk' | 'mashup';

export interface MasteringSettings {
  eq: {
    low: number;
    mid: number;
    high: number;
  };
  compression: number;
  reverb: number;
  stereoWidth: number;
  bassBoost: number;
}
