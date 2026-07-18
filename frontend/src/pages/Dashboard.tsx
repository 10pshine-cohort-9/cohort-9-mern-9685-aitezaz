import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { 
  LogOut, Plus, Search, Trash2, MapPin, Mic, MicOff, 
  Brain, Pin, Tag, Sparkles, User, FileText, Check 
} from 'lucide-react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { FaRegStickyNote, FaFolderOpen } from 'react-icons/fa';

// Leaflet coordinate marker icon fix for React
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function Dashboard({ user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [noteType, setNoteType] = useState('quick'); // quick, smart, geo
  const [tags, setTags] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  // Map state
  const [markerPosition, setMarkerPosition] = useState<[number, number]>([30.3753, 69.3451]); // Center of Pakistan
  const [mapAddress, setMapAddress] = useState('Click on map to tag location');

  // AI Summary state
  const [summarizedNoteId, setSummarizedNoteId] = useState(null);
  const [aiSummary, setAiSummary] = useState('');

  // Fetch all notes on mount
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await axios.get('/api/v1/notes');
      if (response.data.status === 'success') {
        setNotes(response.data.data.notes);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load notes');
    }
  };

  // Handle Note Submission
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!title || !content) {
      toast.error('Title and content are required');
      return;
    }

    const tagList = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    const locationData = noteType === 'geo' ? {
      latitude: markerPosition[0],
      longitude: markerPosition[1],
      address: mapAddress
    } : null;

    try {
      const response = await axios.post('/api/v1/notes', {
        title,
        content,
        type: noteType,
        tags: tagList,
        location: locationData
      });

      if (response.data.status === 'success') {
        toast.success('Note added successfully!');
        setTitle('');
        setContent('');
        setTags('');
        setNoteType('quick');
        setMapAddress('Click on map to tag location');
        fetchNotes();
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to add note');
    }
  };

  // Toggle Pin Status
  const handleTogglePin = async (noteId, currentPin) => {
    try {
      const response = await axios.patch(`/api/v1/notes/${noteId}`, {
        isPinned: !currentPin
      });
      if (response.data.status === 'success') {
        toast.success(currentPin ? 'Note unpinned' : 'Note pinned to top');
        fetchNotes();
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update pin status');
    }
  };

  // Delete Note
  const handleDeleteNote = async (noteId) => {
    try {
      await axios.delete(`/api/v1/notes/${noteId}`);
      toast.success('Note deleted');
      fetchNotes();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete note');
    }
  };

  // Request AI Summary
  const handleAISummarize = async (noteId) => {
    setSummarizedNoteId(noteId);
    setAiSummary('Generating AI Summary...');
    try {
      const response = await axios.post(`/api/v1/notes/${noteId}/summarize`);
      if (response.data.status === 'success') {
        setAiSummary(response.data.data.summary);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to contact AI service');
      setAiSummary('');
    }
  };

  // Voice Recording Control
  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      setContent(prev => prev + (prev ? ' ' : '') + transcript);
    };

    rec.onerror = (e) => {
      console.error(e);
      toast.error('Voice input error occurred');
      setIsRecording(false);
    };

    rec.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = rec;
    rec.start();
    setIsRecording(true);
    toast.success('Listening... Start speaking.');
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      toast.success('Voice input captured!');
    }
  };

  // Location selector helper component
  function LocationMarker() {
    useMapEvents({
      click: async (e) => {
        const { lat, lng } = e.latlng;
        setMarkerPosition([lat, lng]);
        setMapAddress('Fetching location address...');

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          setMapAddress(data.display_name || `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
        } catch (error) {
          setMapAddress(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
        }
      },
    });

    return <Marker position={markerPosition} />;
  }

  // Get unique tags list for sidebar filter
  const allTags = [...new Set(notes.flatMap(n => n.tags || []))];

  // Filtering Notes
  const filteredNotes = notes.filter(note => {
    const matchesSearch = 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
    
    return matchesSearch && matchesTag;
  });

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-900 bg-slate-900/30 flex flex-col justify-between">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <span className="text-2xl text-emerald-400"><FaRegStickyNote /></span>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-transparent">
              Vibe Notes
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Logged In As
              </span>
              <div className="flex items-center space-x-3 mt-2 p-2 bg-slate-900/50 rounded-xl">
                <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <User className="h-4 w-4" />
                </div>
                <div className="truncate">
                  <p className="text-sm font-medium text-slate-200">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                Filter by Tag
              </span>
              <button 
                onClick={() => setSelectedTag('')}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all ${!selectedTag ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-slate-400 hover:bg-slate-900'}`}
              >
                All Notes
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm mt-1 transition-all flex items-center space-x-2 ${selectedTag === tag ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-slate-400 hover:bg-slate-900'}`}
                >
                  <Tag className="h-3 w-3" />
                  <span className="truncate">{tag}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-900">
          <button
            onClick={onLogout}
            className="flex w-full items-center justify-center space-x-2 rounded-xl bg-slate-900 py-3 text-sm font-medium text-slate-400 hover:text-slate-200 transition-all hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header with Search */}
        <header className="h-16 border-b border-slate-900 bg-slate-900/10 flex items-center justify-between px-8">
          <div className="relative w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500" />
            </div>
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full rounded-xl border border-slate-900 bg-slate-950/40 py-2 pl-10 pr-3 text-sm text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </header>

        {/* Dashboard Panels */}
        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Note Form Column */}
          <div className="xl:col-span-1 space-y-6">
            <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-2xl">
              <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                <Plus className="h-5 w-5 text-emerald-400" />
                <span>Create Vibe Note</span>
              </h3>

              <form onSubmit={handleAddNote} className="space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="Note Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-900 bg-slate-950/50 py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Content Editor with Voice capture */}
                <div className="relative">
                  <textarea
                    placeholder="Start typing or use voice input..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                    className="w-full rounded-xl border border-slate-900 bg-slate-950/50 py-3 pl-4 pr-12 text-sm text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none resize-none"
                    required
                  />
                  <div className="absolute right-3 bottom-3">
                    {isRecording ? (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all"
                      >
                        <MicOff className="h-4 w-4 animate-pulse" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={startRecording}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all border border-slate-900"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Tags (comma-separated: work, personal)"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full rounded-xl border border-slate-900 bg-slate-950/50 py-3 px-4 text-sm text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Note Type Selector */}
                <div>
                  <label className="text-xs text-slate-500 font-medium uppercase tracking-wider block mb-2">
                    Note Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'quick', icon: FileText, label: 'Quick' },
                      { id: 'smart', icon: Brain, label: 'AI Smart' },
                      { id: 'geo', icon: MapPin, label: 'Geo Map' }
                    ].map(type => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setNoteType(type.id)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${noteType === type.id ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-slate-950/30 border-slate-900 text-slate-400 hover:bg-slate-900/50'}`}
                        >
                          <Icon className="h-4 w-4 mb-1" />
                          <span className="text-xs">{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Geo Note Coordinate Panel */}
                {noteType === 'geo' && (
                  <div className="space-y-2">
                    <label className="text-xs text-slate-500 font-medium uppercase tracking-wider block">
                      Tag Coordinates (Click Map to change)
                    </label>
                    <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-900 text-xs space-y-1">
                      <p className="text-slate-300 font-medium truncate">{mapAddress}</p>
                      <p className="text-slate-500">
                        Lat: {markerPosition[0].toFixed(5)} / Lng: {markerPosition[1].toFixed(5)}
                      </p>
                    </div>
                    {/* Tiny Map preview */}
                    <div className="h-48 w-full border border-slate-900 rounded-xl overflow-hidden relative z-10">
                      <MapContainer center={markerPosition} zoom={5} scrollWheelZoom={false}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <LocationMarker />
                      </MapContainer>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 transition-all font-semibold text-white text-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Note</span>
                </button>
              </form>
            </div>
          </div>

          {/* Notes Grid Column */}
          <div className="xl:col-span-2 space-y-6">
            {/* AI Summary Banner if active */}
            {aiSummary && (
              <div className="p-4 bg-emerald-950/20 border border-emerald-900/50 rounded-2xl flex items-start space-x-3 text-slate-200">
                <Sparkles className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    AI Insights summary
                  </p>
                  <p className="text-sm mt-1">{aiSummary}</p>
                </div>
                <button 
                  onClick={() => setAiSummary('')}
                  className="text-slate-400 hover:text-slate-200 text-xs px-2 py-1 rounded bg-slate-900 border border-slate-800"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredNotes.length === 0 ? (
                <div className="col-span-2 p-12 text-center border border-slate-900 rounded-2xl bg-slate-900/10">
                  <span className="text-4xl block mb-3 text-slate-600 flex justify-center"><FaFolderOpen /></span>
                  <p className="text-slate-400 text-sm font-medium">No vibe notes created yet.</p>
                  <p className="text-slate-500 text-xs mt-1">Start writing notes on the left panel.</p>
                </div>
              ) : (
                filteredNotes.map(note => (
                  <div
                    key={note._id}
                    className={`p-6 rounded-2xl border bg-slate-900/20 flex flex-col justify-between transition-all ${note.isPinned ? 'border-emerald-500/30 shadow-emerald-950/10 shadow-lg' : 'border-slate-900'}`}
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className={`h-2 w-2 rounded-full ${note.type === 'smart' ? 'bg-indigo-400' : note.type === 'geo' ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                          <h4 className="font-bold text-slate-200 truncate max-w-[180px]">
                            {note.title}
                          </h4>
                        </div>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => handleTogglePin(note._id, note.isPinned)}
                            className={`p-1.5 rounded-lg hover:bg-slate-800 transition-all ${note.isPinned ? 'text-emerald-400' : 'text-slate-600 hover:text-slate-400'}`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note._id)}
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-600 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-slate-400 whitespace-pre-line leading-relaxed mb-4">
                        {note.content}
                      </p>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-900/60">
                      {/* Location display if geo */}
                      {note.type === 'geo' && note.location && (
                        <div className="flex items-center space-x-1.5 text-xs text-amber-400">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{note.location.address}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1">
                          {note.tags?.map(t => (
                            <span 
                              key={t}
                              className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-800 text-slate-400 font-medium"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>

                        {/* AI button for Smart Note */}
                        {note.type === 'smart' && (
                          <button
                            onClick={() => handleAISummarize(note._id)}
                            className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-all"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>Ask AI</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
