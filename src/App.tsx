// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Music, Film, Scissors, FolderKanban, Settings, Play, Square, Sparkles, Plus, Trash2, Check, Volume2, Download, Image as ImageIcon } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('music');
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);

  const [musicPrompt, setMusicPrompt] = useState('');
  const [musicGenre, setMusicGenre] = useState('Pop / Acoustic');
  const [generatedLyrics, setGeneratedLyrics] = useState('');

  const [storyIdea, setStoryIdea] = useState('');
  const [generatedScript, setGeneratedScript] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');

  const [timelineClips, setTimelineClips] = useState([
    { id: 1, name: 'Scene 1: Opening Shot', duration: '00:05', type: 'video' },
    { id: 2, name: 'AI Voiceover Track', duration: '00:15', type: 'voice' },
    { id: 3, name: 'Background Acoustic Beat', duration: '00:30', type: 'music' },
  ]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('volo_gemini_key') || '';
    const savedProjects = JSON.parse(localStorage.getItem('volo_projects') || '[]');
    setApiKey(savedKey);
    setProjects(savedProjects);
  }, []);

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('volo_gemini_key', key);
    setShowSettings(false);
  };

  const saveProject = (title, type, content) => {
    const newProj = { id: Date.now(), title, type, content, date: new Date().toLocaleDateString() };
    const updated = [newProj, ...projects];
    setProjects(updated);
    localStorage.setItem('volo_projects', JSON.stringify(updated));
    alert('រក្សាទុក Project បានជោគជ័យ!');
  };

  const downloadText = (filename, text) => {
    const element = document.createElement('a');
    const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `${filename}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('កម្មវិធី Browser របស់អ្នកមិនគាំទ្រការអានសំឡេងទេ។');
    }
  };

  const callGemini = async (promptText) => {
    if (!apiKey) {
      return `✨ [Demo Mode - សូមដាក់ Gemini API Key ក្នុង API Settings ដើម្បីប្រើ AI ពិត]\n\nលទ្ធផលគំរូសម្រាប់៖ "${promptText}"`;
    }
    try {
      const base = 'https://generativelanguage.' + 'googleapis.com';
      const path = '/v1beta/models/gemini-2.5-flash:generateContent?key=';
      const res = await fetch(base + path + apiKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
      });
      const data = await res.json();
      return data?.candidates?.at(0)?.content?.parts?.at(0)?.text || 'មិនអាចបង្កើតលទ្ធផលបានទេ សូមពិនិត្យ API Key របស់អ្នក។';
    } catch {
      return 'មានបញ្ហាក្នុងការភ្ជាប់ទៅកាន់ AI សូមព្យាយាមម្តងទៀត។';
    }
  };

  const handleGenerateMusic = async () => {
    if (!musicPrompt) return;
    setLoading(true);
    const res = await callGemini(`Write full song lyrics in Khmer and English style for genre "${musicGenre}" about: ${musicPrompt}. Include [Verse] and [Chorus].`);
    setGeneratedLyrics(res);
    setLoading(false);
  };

  const handleGenerateStory = async () => {
    if (!storyIdea) return;
    setLoading(true);
    const imgPrompt = encodeURIComponent(`cinematic movie scene, ${storyIdea}, 8k digital art`);
    setGeneratedImage(`https://pollinations.ai{imgPrompt}?width=800&height=450&nologo=true`);
    const res = await callGemini(`Write a 4-scene short movie script in Khmer with visual descriptions and character dialogue based on this idea: ${storyIdea}`);
    setGeneratedScript(res);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg">V</div>
            <div>
              <h1 className="font-bold text-lg tracking-wide text-white">VOLO AI</h1>
              <p className="text-xs text-slate-400">Creative Studio Pro</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button onClick={() => setActiveTab('music')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === 'music' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <Music className="w-4 h-4" /> AI Music (ផលិតចម្រៀង)
            </button>
            <button onClick={() => setActiveTab('story')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === 'story' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <Film className="w-4 h-4" /> AI Story & Video (ធ្វើរឿង)
            </button>
            <button onClick={() => setActiveTab('editor')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === 'editor' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <Scissors className="w-4 h-4" /> Auto Editor (កាត់តវីដេអូ)
            </button>
            <button onClick={() => setActiveTab('projects')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === 'projects' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <FolderKanban className="w-4 h-4" /> My Projects ({projects.length})
            </button>
          </nav>
        </div>

        <button onClick={() => setShowSettings(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800">
          <Settings className="w-4 h-4" /> API Settings {apiKey ? '✅' : '⚠️'}
        </button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'music' && (
          <div className="max-w-3xl space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2"><Music className="text-indigo-400" /> AI Music & Lyrics Studio</h2>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">ប្រភេទចង្វាក់ភ្លេង (Genre)</label>
                <select value={musicGenre} onChange={(e) => setMusicGenre(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white">
                  <option>Pop / Acoustic</option>
                  <option>Hip-Hop / Rap</option>
                  <option>Lo-Fi Chill Beat</option>
                  <option>Khmer Modern Ballad</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">បរិយាយពីអត្ថន័យបទចម្រៀង (Prompt)</label>
                <textarea rows={3} value={musicPrompt} onChange={(e) => setMusicPrompt(e.target.value)} placeholder="ឧទាហរណ៍៖ បទចម្រៀងនិយាយពីការតស៊ូដើម្បីក្តីស្រមៃ..." className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" />
              </div>
              <button onClick={handleGenerateMusic} disabled={loading} className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 rounded-xl font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> {loading ? 'កំពុងនិពន្ធ...' : 'បង្កើតទំនុកច្រៀង និងភ្លេង'}
              </button>
            </div>

            {generatedLyrics && (
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-indigo-400 flex items-center gap-2"><Volume2 className="w-4 h-4" /> លទ្ធផលបទចម្រៀង ({musicGenre})</span>
                  <div className="flex gap-2">
                    <button onClick={() => speakText(generatedLyrics)} className="text-xs bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 px-3 py-1.5 rounded-lg flex items-center gap-1">
                      {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />} {isSpeaking ? 'បញ្ឈប់សំឡេង' : 'ស្តាប់ AI អាន'}
                    </button>
                    <button onClick={() => downloadText('VOLO-Song-Lyrics', generatedLyrics)} className="text-xs bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 px-3 py-1.5 rounded-lg flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> ទាញយក
                    </button>
