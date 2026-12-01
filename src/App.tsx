import React, { useState, useEffect } from 'react';
// @ts-nocheck
import { Music, Film, Scissors, FolderKanban, Settings, Play, Sparkles, Plus, Trash2, Check, Volume2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'music' | 'story' | 'editor' | 'projects'>('music');
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);

  const [musicPrompt, setMusicPrompt] = useState('');
  const [musicGenre, setMusicGenre] = useState('Pop / Acoustic');
  const [generatedLyrics, setGeneratedLyrics] = useState('');

  const [storyIdea, setStoryIdea] = useState('');
  const [generatedScript, setGeneratedScript] = useState('');

  const [timelineClips, setTimelineClips] = useState([
    { id: 1, name: 'Scene 1: Opening Shot', duration: '00:05', type: 'video' },
    { id: 2, name: 'AI Voiceover Track', duration: '00:15', type: 'voice' },
    { id: 3, name: 'Background Acoustic Beat', duration: '00:30', type: 'music' },
  ]);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('volo_gemini_key') || '';
    const savedProjects = JSON.parse(localStorage.getItem('volo_projects') || '[]');
    setApiKey(savedKey);
    setProjects(savedProjects);
  }, []);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('volo_gemini_key', key);
    setShowSettings(false);
  };

  const saveProject = (title: string, type: string, content: string) => {
    const newProj = { id: Date.now(), title, type, content, date: new Date().toLocaleDateString() };
    const updated = [newProj, ...projects];
    setProjects(updated);
    localStorage.setItem('volo_projects', JSON.stringify(updated));
    alert('រក្សាទុក Project បានជោគជ័យ!');
  };

  const callGemini = async (promptText: string) => {
    if (!apiKey) {
      return `✨ [Demo Mode - សូមដាក់ Gemini API Key ក្នុង Settings ដើម្បីប្រើ AI ពិត]\n\nលទ្ធផលគំរូសម្រាប់៖ "${promptText}"\n\n[Verse 1]\nក្រោមពន្លឺភ្លើងរាត្រីដ៏សែនស្ងប់ស្ងាត់\nបេះដូងរសាត់នឹកដល់រឿងរ៉ាវកន្លង...\n\n[Chorus]\nបង្កើតស្នាដៃថ្មីជាមួយ VOLO AI\nផលិតចម្រៀង និងសាច់រឿងដោយសេរី!`;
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
      return data?.candidates?.at(0)?.content?.parts?.at(0)?.text || 'Error';
    } catch {
      return 'Connection Error';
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
              <p className="text-xs text-slate-400">Creative Studio</p>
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
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-indigo-400 flex items-center gap-2"><Volume2 className="w-4 h-4" /> Audio Preview ({musicGenre})</span>
                  <button onClick={() => saveProject(musicPrompt.slice(0, 25) || 'New Song', 'Music', generatedLyrics)} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg">រក្សាទុក Project</button>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl flex items-center gap-4 border border-slate-800">
                  <button onClick={() => setIsPlaying(!isPlaying)} className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center"><Play className="w-4 h-4" /></button>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden"><div className="w-1/3 h-full bg-indigo-500"></div></div>
                  <span className="text-xs text-slate-400">01:12 / 03:20</span>
                </div>
                <pre className="whitespace-pre-wrap text-sm text-slate-300 font-sans leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">{generatedLyrics}</pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'story' && (
          <div className="max-w-3xl space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2"><Film className="text-purple-400" /> AI Story & Video Generator</h2>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <label className="block text-sm text-slate-400">សរសេរគំនិតសាច់រឿងខ្លីរបស់អ្នក</label>
              <textarea rows={3} value={storyIdea} onChange={(e) => setStoryIdea(e.target.value)} placeholder="ឧទាហរណ៍៖ រឿងនិទានអំពីយុវជនម្នាក់ដែលបង្កើតមនុស្សយន្ត AI ដំបូងគេនៅកម្ពុជា..." className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" />
              <button onClick={handleGenerateStory} disabled={loading} className="bg-purple-600 hover:bg-purple-500 px-6 py-2.5 rounded-xl font-medium flex items-center gap-2">
