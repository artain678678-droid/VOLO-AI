// @ts-nocheck
import React, { useState, useRef, useEffect } from 'react';
import { Users, FileText, Music, Film, Video, Play, Pause, Download, Upload, Sparkles, Lock, Unlock, Volume2 } from 'lucide-react';

export default function App() {
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState('mv');
  const [ratio, setRatio] = useState('16:9');
  const [duration, setDuration] = useState(15);
  const [loading, setLoading] = useState(false);

  const [cast, setCast] = useState([]);
  const [charName, setCharName] = useState('');
  const [charPrompt, setCharPrompt] = useState('');
  const [faceLocked, setFaceLocked] = useState(true);

  const [idea, setIdea] = useState('');
  const [scriptText, setScriptText] = useState('');
  const [scenes, setScenes] = useState([
    { id: 1, text: 'ភ្លៀងធ្លាក់រាត្រី នាទីក្រុងភ្នំពេញ', action: 'Singing Lip-Sync', img: '', video: '' },
    { id: 2, text: 'ដើរកាត់មាត់ទន្លេ នឹកដល់អនុស្សាវរីយ៍', action: 'Walking & Looking', img: '', video: '' }
  ]);

  const [musicStyle, setMusicStyle] = useState('Khmer Ballad');
  const [audioUrl, setAudioUrl] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef(null);
  const audioRef = useRef(null);

  const handleUploadCast = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCast([...cast, { id: Date.now(), name: charName || 'តួអង្គពិត', img: url, type: 'Real' }]);
    setCharName('');
  };

  const handleGenerateAICast = () => {
    if (!charPrompt) return;
    setLoading(true);
    const url = `https://pollinations.ai{encodeURIComponent(charPrompt + ', cinematic portrait, photorealistic, 8k')}?width=800&height=800&nologo=true&seed=${Date.now()}`;
    setCast([...cast, { id: Date.now(), name: charName || 'AI Star', img: url, type: 'AI' }]);
    setCharName('');
    setLoading(false);
  };

  const handleGenerateScript = async () => {
    if (!idea) return;
    setLoading(true);
    try {
      const prompt = mode === 'mv'
        ? `Write 4 short emotional Khmer song lyrics lines about: ${idea}. Return only 4 lines.`
        : `Write 4 short Khmer movie dialogue lines about: ${idea}. Return only 4 lines.`;
      const res = await fetch(`https://pollinations.ai{encodeURIComponent(prompt)}`);
      const txt = await res.text();
      const lines = txt.split('\n').map(l => l.replace(/^[0-9.-]+\s*/, '').trim()).filter(Boolean).slice(0, 4);
      const finalLines = lines.length >= 2 ? lines : [idea, 'រាត្រីដ៏សែនមនោសញ្ចេតនា', 'ក្តីស្រមៃក្លាយជាការពិត', 'បញ្ចប់ដោយស្នាមញញឹម'];
      setScriptText(finalLines.join('\n'));
      setScenes(finalLines.map((line, i) => ({
        id: i + 1,
        text: line,
        action: mode === 'mv' ? 'Singing Lip-Sync' : 'Dialogue Acting',
        img: `https://pollinations.ai{encodeURIComponent(line + ', cinematic movie scene, 8k')}?width=1280&height=720&nologo=true&seed=${Date.now() + i}`,
        video: ''
      })));
    } catch {
      setScriptText(idea);
    }
    setLoading(false);
  };

  const playSynthBeat = () => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [261.63, 329.63, 392.0, 349.23];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (idx + 1) * 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.6);
      osc.stop(ctx.currentTime + (idx + 1) * 0.6);
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (audioRef.current && audioUrl) audioRef.current.play();
    else playSynthBeat();

    if (mode === 'movie' && voiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(scenes.map(s => s.text).join('. '));
      window.speechSynthesis.speak(u);
    }

    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      drawFrame(pct);
      if (pct >= 100) {
        setIsPlaying(false);
        clearInterval(timer);
      }
    }, 50);

    return () => {
      clearInterval(timer);
      if (audioRef.current) audioRef.current.pause();
      window.speechSynthesis?.cancel();
    };
  }, [isPlaying]);

  const drawFrame = (pct) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const idx = Math.min(scenes.length - 1, Math.floor((pct / 100) * scenes.length));
    const currentScene = scenes[idx] || scenes[0];

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const zoom = 1 + (pct % 25) * 0.003;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    if (cast[0]?.img) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = cast[0].img;
      if (img.complete) {
        ctx.drawImage(img, w * 0.25, h * 0.1, w * 0.5, h * 0.75);
      }
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(w * 0.1, h * 0.82, w * 0.8, h * 0.12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(currentScene?.text || 'VOLO AI Studio', w / 2, h * 0.89);
  };

  const handleExportVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExporting(true);
    setIsPlaying(true);
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `VOLO-AI-${mode}-${Date.now()}.webm`;
      a.click();
      setExporting(false);
    };
    recorder.start();
    setTimeout(() => recorder.stop(), Math.min(duration, 15) * 1000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-bold text-lg text-indigo-400">
          <Sparkles className="w-5 h-5" /> VOLO AI <span className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded">5-in-1 Pro</span>
        </div>
        <div className="flex gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button onClick={() => setMode('mv')} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${mode === 'mv' ? 'bg-indigo-600' : 'text-slate-400'}`}>🎵 វីដេអូចម្រៀង (MV)</button>
          <button onClick={() => setMode('movie')} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${mode === 'movie' ? 'bg-purple-600' : 'text-slate-400'}`}>🎬 រឿងភាពយន្ត (Movie)</button>
        </div>
        <div className="flex gap-2 text-xs">
          <select value={ratio} onChange={(e) => setRatio(e.target.value)} className="bg-slate-800 rounded-lg px-2 py-1.5">
            <option value="16:9">16:9 YouTube</option>
            <option value="9:16">9:16 TikTok</option>
          </select>
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="bg-slate-800 rounded-lg px-2 py-1.5">
            <option value={15}>15 វិនាទី</option>
            <option value={30}>30 វិនាទី</option>
            <option value={60}>1 នាទី</option>
          </select>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-60 bg-slate-900 border-r border-slate-800 p-4 space-y-2">
          {[
            { id: 1, icon: Users, label: '១. តួអង្គពិត & AI' },
            { id: 2, icon: FileText, label: '២. សាច់រឿង & ចម្រៀង' },
            { id: 3, icon: Music, label: '៣. ភ្លេង & សំឡេង' },
            { id: 4, icon: Film, label: '៤. ផលិតឈុតវីដេអូ' },
            { id: 5, icon: Video, label: '៥. បង្គុំវីដេអូ HD' },
          ].map((s) => (
            <button key={s.id} onClick={() => setStep(s.id)} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium ${step === s.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <s.icon className="w-4 h-4" /> {s.label}
            </button>
          ))}
        </aside>

        <main className="flex-1 p-6 overflow-y-auto">
          {step === 1 && (
            <div className="max-w-2xl space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">១. គ្រប់គ្រងតួអង្គ (មនុស្សពិត និង AI)</h2>
                <button onClick={() => setFaceLocked(!faceLocked)} className="text-xs bg-emerald-600/20 text-emerald-300 px-3 py-1.5 rounded-lg flex items-center gap-1">
                  {faceLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />} Face Lock: {faceLocked ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
