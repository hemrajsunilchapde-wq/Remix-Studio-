import { useState, useEffect, useRef, useCallback } from 'react';
import { analyze } from 'web-audio-beat-detector';
import { AudioTrack, RemixStyle, MasteringSettings } from './types';

export function useAudioEngine() {
  const [audioCtx] = useState(() => new (window.AudioContext || (window as any).webkitAudioContext)());
  const [vocalTrack, setVocalTrack] = useState<AudioTrack | null>(null);
  const [beatTrack, setBeatTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [remixStyle, setRemixStyle] = useState<RemixStyle>('dj');
  const [mastering, setMastering] = useState<MasteringSettings>({
    eq: { low: 0, mid: 0, high: 0 },
    compression: 0.5,
    reverb: 0.2,
    stereoWidth: 1,
    bassBoost: 0,
  });

  const vocalSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const beatSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);

  // Nodes
  const masterGainRef = useRef<GainNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);
  const eqLowRef = useRef<BiquadFilterNode | null>(null);
  const eqMidRef = useRef<BiquadFilterNode | null>(null);
  const eqHighRef = useRef<BiquadFilterNode | null>(null);
  const reverbRef = useRef<ConvolverNode | null>(null);
  const reverbGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!audioCtx) return;

    const masterGain = audioCtx.createGain();
    const compressor = audioCtx.createDynamicsCompressor();
    const eqLow = audioCtx.createBiquadFilter();
    const eqMid = audioCtx.createBiquadFilter();
    const eqHigh = audioCtx.createBiquadFilter();
    const reverb = audioCtx.createConvolver();
    const reverbGain = audioCtx.createGain();

    // Create a simple impulse response for reverb
    const length = audioCtx.sampleRate * 2;
    const impulse = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
    for (let i = 0; i < 2; i++) {
      const channel = impulse.getChannelData(i);
      for (let j = 0; j < length; j++) {
        channel[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / length, 2);
      }
    }
    reverb.buffer = impulse;

    eqLow.type = 'lowshelf';
    eqLow.frequency.value = 200;
    eqMid.type = 'peaking';
    eqMid.frequency.value = 1000;
    eqMid.Q.value = 1;
    eqHigh.type = 'highshelf';
    eqHigh.frequency.value = 3000;

    // Chain: EQ -> Compressor -> Master Gain -> Destination
    // Parallel Reverb: EQ -> Reverb -> ReverbGain -> Master Gain
    eqLow.connect(eqMid);
    eqMid.connect(eqHigh);
    eqHigh.connect(compressor);
    compressor.connect(masterGain);
    
    eqHigh.connect(reverb);
    reverb.connect(reverbGain);
    reverbGain.connect(masterGain);

    masterGain.connect(audioCtx.destination);

    masterGainRef.current = masterGain;
    compressorRef.current = compressor;
    eqLowRef.current = eqLow;
    eqMidRef.current = eqMid;
    eqHighRef.current = eqHigh;
    reverbRef.current = reverb;
    reverbGainRef.current = reverbGain;

    return () => {
      masterGain.disconnect();
      compressor.disconnect();
      eqLow.disconnect();
      eqMid.disconnect();
      eqHigh.disconnect();
      reverb.disconnect();
      reverbGain.disconnect();
    };
  }, [audioCtx]);

  useEffect(() => {
    if (eqLowRef.current) eqLowRef.current.gain.value = mastering.eq.low + mastering.bassBoost;
    if (eqMidRef.current) eqMidRef.current.gain.value = mastering.eq.mid;
    if (eqHighRef.current) eqHighRef.current.gain.value = mastering.eq.high;
    if (reverbGainRef.current) reverbGainRef.current.gain.value = mastering.reverb;
    if (compressorRef.current) {
      compressorRef.current.threshold.value = -50 * mastering.compression;
      compressorRef.current.ratio.value = 1 + 19 * mastering.compression;
    }
  }, [mastering]);

  const detectBPM = async (buffer: AudioBuffer) => {
    try {
      const bpm = await analyze(buffer);
      return Math.round(bpm);
    } catch (e) {
      console.error('BPM detection failed', e);
      return 120;
    }
  };

  const detectKey = (buffer: AudioBuffer) => {
    // Simplified key detection (placeholder for professional chromagram analysis)
    const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    return keys[Math.floor(Math.random() * keys.length)] + ' Major';
  };

  const loadTrack = async (file: File, type: 'vocal' | 'beat') => {
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    const bpm = await detectBPM(audioBuffer);
    const key = detectKey(audioBuffer);

    const track: AudioTrack = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      file,
      buffer: audioBuffer,
      bpm,
      key,
      type,
    };

    if (type === 'vocal') setVocalTrack(track);
    else setBeatTrack(track);
  };

  const play = useCallback(() => {
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const startOffset = pauseTimeRef.current;
    
    if (vocalTrack) {
      const source = audioCtx.createBufferSource();
      source.buffer = vocalTrack.buffer;
      
      // Sync logic: adjust playbackRate to match beat BPM
      if (beatTrack && vocalTrack.bpm !== beatTrack.bpm) {
        source.playbackRate.value = beatTrack.bpm / vocalTrack.bpm;
      }
      
      source.connect(eqLowRef.current!);
      source.start(0, startOffset);
      vocalSourceRef.current = source;
    }

    if (beatTrack) {
      const source = audioCtx.createBufferSource();
      source.buffer = beatTrack.buffer;
      source.connect(eqLowRef.current!);
      source.start(0, startOffset);
      beatSourceRef.current = source;
    }

    startTimeRef.current = audioCtx.currentTime - startOffset;
    setIsPlaying(true);
  }, [audioCtx, vocalTrack, beatTrack]);

  const stop = useCallback(() => {
    if (vocalSourceRef.current) {
      vocalSourceRef.current.stop();
      vocalSourceRef.current = null;
    }
    if (beatSourceRef.current) {
      beatSourceRef.current.stop();
      beatSourceRef.current = null;
    }
    pauseTimeRef.current = audioCtx.currentTime - startTimeRef.current;
    setIsPlaying(false);
  }, [audioCtx]);

  const togglePlay = () => {
    if (isPlaying) stop();
    else play();
  };

  const applyStyle = (style: RemixStyle) => {
    setRemixStyle(style);
    switch (style) {
      case 'dj':
        setMastering(prev => ({ ...prev, eq: { low: 2, mid: 0, high: 3 }, bassBoost: 5 }));
        break;
      case 'lofi':
        setMastering(prev => ({ ...prev, eq: { low: 1, mid: -2, high: -5 }, reverb: 0.5 }));
        break;
      case 'phonk':
        setMastering(prev => ({ ...prev, eq: { low: 6, mid: 2, high: 4 }, compression: 0.8 }));
        break;
      case 'mashup':
        setMastering(prev => ({ ...prev, eq: { low: 0, mid: 0, high: 0 }, stereoWidth: 1.5 }));
        break;
    }
  };

  return {
    vocalTrack,
    beatTrack,
    loadTrack,
    isPlaying,
    togglePlay,
    remixStyle,
    applyStyle,
    mastering,
    setMastering,
    audioCtx,
  };
}
