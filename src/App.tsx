// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Music, Film, Scissors, FolderKanban, Settings, Play, Pause, Sparkles, Plus, Trash2, Check, Volume2, Download, Image as ImageIcon } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('story');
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
    setApiKey(localStorage.getItem('volo_gemini_key') || '');
    setProjects(JSON.parse(localStorage.getItem('volo_projects') || '[]'));
  }, []);

  const saveApiKey = (key) => {
    setApiKey(key.trim());
    localStorage.setItem('volo_gemini_key', key.trim());
    setShowSettings(false);
  };

  const saveProject = (title, type, content) => {
    const updated = [{ id: Date.now(), title, type, content, date: new Date().toLocaleDateString() }, ...projects];
    setProjects(updated);
    localStorage.setItem('volo_projects', JSON.stringify(updated));
    alert('រក្សាទុក Project បានជោគជ័យ!');
  };

  const downloadText = (filename, text) => {
    const el = document.createElement('a');
    el.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    el.download = `${filename}.txt`;
    el.click();
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return alert('Browser មិនគាំទ្រសំឡេង');
    window.speechSynthesis.cancel();
    if (isSpeaking) return setIsSpeaking(false);
    const u = new SpeechSynthesisUtterance(text);
    u.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const callGemini = async (promptText) => {
    if (!apiKey) return '✨ សូមដាក់ API Key ក្នុង API Settings ជាមុនសិន';
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash-latest'];
    let lastErr = '';
    for (const m of models) {
      try {
        const host = ['https://generativelanguage', 'googleapis', 'com'].join('.');
        const res = await fetch(`${host}/v1beta/models/${m}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
        });
        const data = await res.json();
        if (data?.candidates?.at(0)?.content?.parts?.at(0)?.text) {
          return data.candidates.at(0).content.parts.at(0).text;
        }
        if (data?.error?.message) lastErr = data.error.message;
      } catch (e) {
        lastErr = e.message;
      }
    }
    return `⚠️ Google API Error: ${lastErr || 'សូមពិនិត្យ API Key របស់អ្នក'}`;
  };

  const handleGenerateMusic = async () => {
    if (!musicPrompt) return;
    setLoading(true);
    setGeneratedLyrics(await callGemini(`Write full song lyrics in Khmer for genre "${musicGenre}" about: ${musicPrompt}. Include [Verse] and [Chorus].`));
    setLoading(false);
  };

  const handleGenerateStory = async () => {
    if (!storyIdea) return;
    setLoading(true);
    setGeneratedImage(`https://picsum.photos{Date.now()}/800/450`);
    setGeneratedScript(await callGemini(`Write a 4-scene short movie script in Khmer with visual descriptions and character dialogue based on this idea: ${storyIdea}`));
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white">V</div>
            <div>
              <h1 className="font-bold text-lg text-white">VOLO AI</h1>
              <p className="text-xs text-slate-400">Creative Studio Pro</p>
            </div>
          </div>
          <nav className="space-y-1.5">
            <button onClick={() => setActiveTab('music')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${activeTab === 'music' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Music className="w-4 h-4" /> AI Music (ផលិតចម្រៀង)</button>
            <button onClick={() => setActiveTab('story')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${activeTab === 'story' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Film className="w-4 h-4" /> AI Story & Video (ធ្វើរឿង)</button>
            <button onClick={() => setActiveTab('editor')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${activeTab === 'editor' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Scissors className="w-4 h-4" /> Auto Editor (កាត់តវីដេអូ)</button>
            <button onClick={() => setActiveTab('projects')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${activeTab === 'projects' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><FolderKanban className="w-4 h-4" /> My Projects ({projects.length})</button>
          </nav>
        </div>
        <button onClick={() => setShowSettings(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 border border-slate-800"><Settings className="w-4 h-4" /> API Settings {apiKey ? '✅' : '⚠️'}</button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'music' && (
          <div className="max-w-3xl space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2"><Music className="text-indigo-400" /> AI Music & Lyrics Studio</h2>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <select value={musicGenre} onChange={(e) => setMusicGenre(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white">
                <option>Pop / Acoustic</option>
                <option>Hip-Hop / Rap</option>
                <option>Lo-Fi Chill Beat</option>
                <option>Khmer Modern Ballad</option>
              </select>
              <textarea rows={3} value={musicPrompt} onChange={(e) => setMusicPrompt(e.target.value)} placeholder="បរិយាយពីអត្ថន័យបទចម្រៀង..." className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" />
              <button onClick={handleGenerateMusic} disabled={loading} className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 rounded-xl font-medium flex items-center gap-2"><Sparkles className="w-4 h-4" /> {loading ? 'កំពុងនិពន្ធ...' : 'បង្កើតទំនុកច្រៀង និងភ្លេង'}</button>
            </div>
            {generatedLyrics && (
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-indigo-400">លទ្ធផលបទចម្រៀង</span>
                  <div className="flex gap-2">
                    <button onClick={() => speakText(generatedLyrics)} className="text-xs bg-indigo-600/20 text-indigo-300 px-3 py-1.5 rounded-lg flex items-center gap-1">{isSpeaking ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />} ស្តាប់ AI អាន</button>
                    <button onClick={() => downloadText('VOLO-Song', generatedLyrics)} className="text-xs bg-emerald-600/20 text-emerald-300 px-3 py-1.5 rounded-lg flex items-center gap-1"><Download className="w-3.5 h-3.5" /> ទាញយក</button>
                    <button onClick={() => saveProject(musicPrompt.slice(0, 20) || 'Song', 'Music', generatedLyrics)} className="text-xs bg-slate-800 px-3 py-1.5 rounded-lg">រក្សាទុក</button>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap text-sm text-slate-300 font-sans bg-slate-950 p-4 rounded-xl border border-slate-800">{generatedLyrics}</pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'story' && (
          <div className="max-w-3xl space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2"><Film className="text-purple-400" /> AI Story & Video Generator</h2>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <textarea rows={3} value={storyIdea} onChange={(e) => setStoryIdea(e.target.value)} placeholder="សរសេរគំនិតសាច់រឿងខ្លីរបស់អ្នក..." className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" />
              <button onClick={handleGenerateStory} disabled={loading} className="bg-purple-600 hover:bg-purple-500 px-6 py-2.5 rounded-xl font-medium flex items-center gap-2"><Sparkles className="w-4 h-4" /> {loading ? 'កំពុងបង្កើត...' : 'បង្កើតរូបភាព និងសាច់រឿង'}</button>
            </div>
            {generatedScript && (
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
