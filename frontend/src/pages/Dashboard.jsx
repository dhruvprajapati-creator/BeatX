import React, { useState } from 'react';
import { songAPI } from '../services/api';
import { Play, Download, Trash2, Loader2 } from 'lucide-react';

const Dashboard = () => {
  const [lyrics, setLyrics] = useState('');
  const [genre, setGenre] = useState('pop');
  const [mood, setMood] = useState('happy');
  const [tempo, setTempo] = useState('medium');
  const [vocalStyle, setVocalStyle] = useState('female');
  const [language, setLanguage] = useState('english');
  const [loading, setLoading] = useState(false);
  const [generatedSong, setGeneratedSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const vocalRef = React.useRef(null);
  const beatRef = React.useRef(null);

  const handleGenerate = async () => {
    if (!lyrics.trim() || lyrics.length < 10) {
      alert('Please enter at least 10 characters of lyrics.');
      return;
    }
    setLoading(true);
    setGeneratedSong(null);
    try {
      const response = await songAPI.generate({ lyrics, genre, mood, tempo, vocalStyle, language });
      setGeneratedSong(response.data);
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.message || 'Failed to generate song. Make sure the backend and AI service are running.';
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const [musicBalance, setMusicBalance] = useState(0.7); // 70% music, 100% vocals
  
  const togglePlay = async () => {
    if (isPlaying) {
      vocalRef.current?.pause();
      beatRef.current?.pause();
      setIsPlaying(false);
    } else {
      try {
        // Sync volumes
        if (beatRef.current) beatRef.current.volume = musicBalance;
        if (vocalRef.current) vocalRef.current.volume = 1.0;

        // Play both
        await Promise.all([
          vocalRef.current?.play(),
          beatRef.current?.play()
        ]);
        
        // Hard sync
        if (beatRef.current) beatRef.current.currentTime = vocalRef.current.currentTime;
        setIsPlaying(true);
      } catch (err) {
        console.error("Playback failed:", err);
      }
    }
  };

  React.useEffect(() => {
    if (beatRef.current) beatRef.current.volume = musicBalance;
  }, [musicBalance]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 gradient-text">Create Your Track</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="glass p-6 rounded-2xl">
            <label className="block text-sm font-medium text-slate-400 mb-2">Song Lyrics</label>
            <textarea
              className="input-field h-64 resize-none"
              placeholder="Type your lyrics here..."
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
            />
          </div>

          {generatedSong && (
            <div className="glass p-6 rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-xl font-semibold mb-4">Studio Monitor</h3>
              <div className="flex flex-col space-y-6">
                <div className="bg-slate-900/80 p-6 rounded-2xl border border-white/5">
                  <div className="flex items-center space-x-6 mb-6">
                    <button 
                      onClick={togglePlay}
                      className="w-16 h-16 rounded-full bg-primary flex items-center justify-center hover:scale-105 transition-all shadow-lg shadow-primary/20"
                    >
                      {isPlaying ? <span className="text-3xl font-bold">||</span> : <Play size={32} fill="currentColor" />}
                    </button>
                    <div className="flex-1">
                      <div className="flex justify-between items-end mb-2">
                        <div>
                          <div className="text-lg font-bold text-white uppercase tracking-wider">{genre} - {mood}</div>
                          <div className="text-xs text-primary font-mono uppercase tracking-widest">
                            {generatedSong.mixingSuccess ? '● Studio Mix' : '● Live Sync Active'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-slate-500 font-mono">00:00 / 02:00</div>
                        </div>
                      </div>
                      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full bg-primary transition-all duration-300 ${isPlaying ? 'w-1/3' : 'w-0'}`}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hidden Audio Elements */}
                <audio 
                  ref={vocalRef} 
                  src={generatedSong.audioUrl} 
                  crossOrigin="anonymous"
                  onEnded={() => setIsPlaying(false)}
                />
                {!generatedSong.mixingSuccess && (
                  <audio 
                    ref={beatRef} 
                    src={generatedSong.beatUrl} 
                    crossOrigin="anonymous"
                    loop
                  />
                )}

                <div className="flex space-x-4">
                  <a
                    href={generatedSong.audioUrl}
                    download
                    className="flex-1 btn-primary py-4 flex items-center justify-center space-x-3 rounded-xl font-bold"
                  >
                    <Download size={24} />
                    <span>Download Studio Mix</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Genre</label>
              <select className="input-field" value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="pop">Pop</option>
                <option value="rock">Rock</option>
                <option value="hiphop">Hip Hop</option>
                <option value="classical">Classical</option>
                <option value="jazz">Jazz</option>
                <option value="edm">EDM</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Mood</label>
              <select className="input-field" value={mood} onChange={(e) => setMood(e.target.value)}>
                <option value="happy">Happy</option>
                <option value="sad">Sad</option>
                <option value="romantic">Romantic</option>
                <option value="energetic">Energetic</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Tempo</label>
              <select className="input-field" value={tempo} onChange={(e) => setTempo(e.target.value)}>
                <option value="slow">Slow</option>
                <option value="medium">Medium</option>
                <option value="fast">Fast</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Vocal Style</label>
              <select className="input-field" value={vocalStyle} onChange={(e) => setVocalStyle(e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="robotic">Robotic</option>
                <option value="operatic">Operatic</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Language</label>
              <select className="input-field" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full btn-primary py-4 text-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  <span>Generating AI Music...</span>
                </>
              ) : (
                <span>Generate Song</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
