import React, { useState, useEffect } from 'react';
import { songAPI } from '../services/api';
import { Play, Download, Trash2, Music } from 'lucide-react';

const Library = () => {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSongs();
  }, []);

  const fetchSongs = async () => {
    try {
      const response = await songAPI.getLibrary();
      setSongs(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this song?')) return;
    try {
      await songAPI.deleteSong(id);
      setSongs(songs.filter(s => s._id !== id));
    } catch (err) {
      alert('Failed to delete song');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-12">
        <h1 className="text-4xl font-bold gradient-text">My Library</h1>
        <div className="text-slate-400">{songs.length} Tracks</div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
        </div>
      ) : songs.length === 0 ? (
        <div className="text-center py-20 glass rounded-3xl">
          <Music className="mx-auto mb-4 text-slate-500" size={48} />
          <h3 className="text-xl font-medium text-slate-300">No songs yet</h3>
          <p className="text-slate-500 mt-2">Generate your first track from the dashboard!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {songs.map((song) => (
            <div key={song._id} className="glass p-6 rounded-2xl flex flex-col hover:border-primary/50 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold truncate w-40">AI Generated #{song._id.slice(-4)}</h3>
                  <span className="inline-block px-2 py-1 rounded-md bg-primary/20 text-primary text-xs font-bold uppercase mt-1">
                    {song.genre}
                  </span>
                </div>
                <button onClick={() => handleDelete(song._id)} className="text-slate-500 hover:text-red-500 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
              
              <div className="mt-auto pt-6 space-y-4">
                <audio src={song.audioUrl} controls className="w-full h-8" />
                <div className="flex space-x-3">
                  <a
                    href={song.audioUrl}
                    download
                    className="flex-1 flex items-center justify-center space-x-2 py-2 glass rounded-xl hover:bg-white/5 text-sm"
                  >
                    <Download size={16} />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
