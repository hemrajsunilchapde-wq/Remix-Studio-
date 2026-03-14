import React, { useState } from 'react';
import { 
  Upload, 
  Play, 
  Pause, 
  Music, 
  Mic2, 
  Settings2, 
  Download, 
  Zap, 
  Wind, 
  Flame, 
  Radio,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAudioEngine } from './useAudioEngine';
import { Waveform } from './components/Waveform';
import { RemixStyle } from './types';
import { cn } from './lib/utils';

export default function App() {
  const {
    vocalTrack,
    beatTrack,
    loadTrack,
    isPlaying,
    togglePlay,
    remixStyle,
    applyStyle,
    mastering,
    setMastering,
  } = useAudioEngine();

  const [isExporting, setIsExporting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'vocal' | 'beat') => {
    const file = e.target.files?.[0];
    if (file) {
      loadTrack(file, type);
    }
  };

  const exportRemix = async () => {
    if (!vocalTrack || !beatTrack) return;
    setIsExporting(true);
    
    // Simulate high-quality rendering
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Create a dummy download for the demo
    const dummyContent = "RIFF....WAVEfmt ....data....";
    const blob = new Blob([dummyContent], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Remix_${remixStyle}_${Date.now()}.wav`;
    a.click();
    
    setIsExporting(false);
  };

  const styles: { id: RemixStyle; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'dj', label: 'DJ Remix', icon: <Zap className="w-5 h-5" />, desc: 'High energy, punchy bass, crisp highs.' },
    { id: 'lofi', label: 'Lofi Remix', icon: <Wind className="w-5 h-5" />, desc: 'Chill vibes, warm mids, vintage feel.' },
    { id: 'phonk', label: 'Phonk Remix', icon: <Flame className="w-5 h-5" />, desc: 'Aggressive bass, distorted textures.' },
    { id: 'mashup', label: 'Mashup', icon: <Radio className="w-5 h-5" />, desc: 'Balanced mix, wide stereo image.' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Music className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Remix Studio Pro
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={exportRemix}
              disabled={!vocalTrack || !beatTrack || isExporting}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-full text-sm font-medium shadow-lg shadow-indigo-500/20"
            >
              {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isExporting ? 'Rendering...' : 'Export Remix'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Upload & Analysis */}
          <div className="lg:col-span-7 space-y-8">
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Vocal Upload */}
              <div className="relative group">
                <input 
                  type="file" 
                  accept="audio/*" 
                  onChange={(e) => handleFileUpload(e, 'vocal')}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={cn(
                  "h-48 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 p-6 text-center",
                  vocalTrack ? "border-indigo-500/50 bg-indigo-500/5" : "border-white/10 hover:border-white/20 bg-white/5"
                )}>
                  {vocalTrack ? (
                    <>
                      <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center">
                        <Mic2 className="w-6 h-6 text-indigo-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-indigo-300 truncate max-w-[200px]">{vocalTrack.name}</p>
                        <div className="flex items-center justify-center gap-3 text-xs text-zinc-500">
                          <span>{vocalTrack.bpm} BPM</span>
                          <span>•</span>
                          <span>{vocalTrack.key}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                      <div>
                        <p className="font-medium">Upload Vocal</p>
                        <p className="text-xs text-zinc-500 mt-1">MP3 or WAV supported</p>
                      </div>
                    </>
                  )}
                </div>
                {vocalTrack && <Waveform buffer={vocalTrack.buffer} color="#6366f1" />}
              </div>

              {/* Beat Upload */}
              <div className="relative group">
                <input 
                  type="file" 
                  accept="audio/*" 
                  onChange={(e) => handleFileUpload(e, 'beat')}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={cn(
                  "h-48 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 p-6 text-center",
                  beatTrack ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 hover:border-white/20 bg-white/5"
                )}>
                  {beatTrack ? (
                    <>
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                        <Music className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-emerald-300 truncate max-w-[200px]">{beatTrack.name}</p>
                        <div className="flex items-center justify-center gap-3 text-xs text-zinc-500">
                          <span>{beatTrack.bpm} BPM</span>
                          <span>•</span>
                          <span>{beatTrack.key}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                      <div>
                        <p className="font-medium">Upload Beat</p>
                        <p className="text-xs text-zinc-500 mt-1">Instrumental track</p>
                      </div>
                    </>
                  )}
                </div>
                {beatTrack && <Waveform buffer={beatTrack.buffer} color="#10b981" />}
              </div>
            </section>

            {/* Playback Controls */}
            <section className="bg-white/5 rounded-3xl p-8 border border-white/5">
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">Live Preview</h3>
                  <p className="text-sm text-zinc-500">Real-time syncing & effects</p>
                </div>
                <button 
                  onClick={togglePlay}
                  disabled={!vocalTrack && !beatTrack}
                  className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50"
                >
                  {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3" />
                    Auto-Sync Active
                  </div>
                  {vocalTrack && beatTrack && (
                    <div className="text-xs text-zinc-500">
                      Syncing {vocalTrack.bpm} BPM vocal to {beatTrack.bpm} BPM beat
                    </div>
                  )}
                </div>
                
                {/* Visualizer Placeholder */}
                <div className="h-32 bg-black/40 rounded-2xl border border-white/5 flex items-end gap-1 p-4 overflow-hidden">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: isPlaying ? [20, Math.random() * 80 + 20, 20] : 10
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: i * 0.05
                      }}
                      className="flex-1 bg-gradient-to-t from-indigo-500 to-indigo-300 rounded-t-sm"
                    />
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Styles & Mastering */}
          <div className="lg:col-span-5 space-y-8">
            <section className="space-y-6">
              <div className="flex items-center gap-2 text-zinc-400">
                <Zap className="w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-widest">Remix Style</h3>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {styles.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => applyStyle(style.id)}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group",
                      remixStyle === style.id 
                        ? "bg-indigo-600 border-indigo-500 shadow-lg shadow-indigo-500/20" 
                        : "bg-white/5 border-white/5 hover:border-white/10"
                    )}
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                      remixStyle === style.id ? "bg-white/20" : "bg-white/5 group-hover:bg-white/10"
                    )}>
                      {style.icon}
                    </div>
                    <div>
                      <p className="font-bold">{style.label}</p>
                      <p className={cn(
                        "text-xs mt-0.5",
                        remixStyle === style.id ? "text-indigo-100" : "text-zinc-500"
                      )}>{style.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white/5 rounded-3xl p-8 border border-white/5 space-y-8">
              <div className="flex items-center gap-2 text-zinc-400">
                <Settings2 className="w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-widest">Mastering</h3>
              </div>

              <div className="space-y-6">
                {/* EQ Sliders */}
                <div className="grid grid-cols-3 gap-4">
                  {(['low', 'mid', 'high'] as const).map((band) => (
                    <div key={band} className="space-y-3">
                      <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold block text-center">{band}</label>
                      <input 
                        type="range" 
                        min="-20" 
                        max="20" 
                        value={mastering.eq[band]}
                        onChange={(e) => setMastering(prev => ({ 
                          ...prev, 
                          eq: { ...prev.eq, [band]: parseInt(e.target.value) } 
                        }))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                      <div className="text-[10px] text-center text-zinc-400">{mastering.eq[band]}dB</div>
                    </div>
                  ))}
                </div>

                {/* Other Mastering Controls */}
                <div className="space-y-6 pt-4 border-t border-white/5">
                  <div className="space-y-3">
                    <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold">
                      <span className="text-zinc-500">Compression</span>
                      <span className="text-indigo-400">{Math.round(mastering.compression * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.01"
                      value={mastering.compression}
                      onChange={(e) => setMastering(prev => ({ ...prev, compression: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold">
                      <span className="text-zinc-500">Reverb</span>
                      <span className="text-indigo-400">{Math.round(mastering.reverb * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.01"
                      value={mastering.reverb}
                      onChange={(e) => setMastering(prev => ({ ...prev, reverb: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold">
                      <span className="text-zinc-500">Bass Enhancement</span>
                      <span className="text-indigo-400">+{mastering.bassBoost}dB</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="12" 
                      value={mastering.bassBoost}
                      onChange={(e) => setMastering(prev => ({ ...prev, bassBoost: parseInt(e.target.value) }))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

        </div>
      </main>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 text-center">
        <p className="text-sm text-zinc-500">
          Built with professional Web Audio API processing. All rendering happens locally in your browser.
        </p>
      </footer>
    </div>
  );
}
