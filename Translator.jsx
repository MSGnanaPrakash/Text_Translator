import React, { useState, useEffect, useCallback } from 'react';
import { 
  Languages, Copy, Check, Volume2, Sparkles, Settings, 
  ChevronDown, ChevronUp, History, Trash2, ArrowLeftRight, Clock
} from 'lucide-react';

// Favorite languages pre-sets
const FAVORITE_LANGUAGES = [
  { name: 'Tamil', code: 'ta', nativeName: 'தமிழ்' },
  { name: 'Telugu', code: 'te', nativeName: 'తెలుగు' },
  { name: 'Hindi', code: 'hi', nativeName: 'हिन्दी' },
];

const OTHER_LANGUAGES = [
  { name: 'Spanish', code: 'es', nativeName: 'Español' },
  { name: 'French', code: 'fr', nativeName: 'Français' },
  { name: 'German', code: 'de', nativeName: 'Deutsch' },
  { name: 'Japanese', code: 'ja', nativeName: '日本語' },
  { name: 'Korean', code: 'ko', nativeName: '한국어' },
  { name: 'Arabic', code: 'ar', nativeName: 'العربية' },
  { name: 'Russian', code: 'ru', nativeName: 'Русский' },
];

export default function Translator() {
  // States
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLang, setTargetLang] = useState('ta'); // Default Tamil
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // RapidAPI config states
  const [apiKey, setApiKey] = useState('');
  const [apiHost, setApiHost] = useState('google-translate1.p.rapidapi.com');
  const [apiUrl, setApiUrl] = useState('https://google-translate1.p.rapidapi.com/language/translate/v2');
  
  // UI states
  const [sourceCopied, setSourceCopied] = useState(false);
  const [targetCopied, setTargetCopied] = useState(false);
  const [history, setHistory] = useState([]);

  // Load configuration from local storage on mount
  useEffect(() => {
    const storedKey = localStorage.getItem('rapidapi_key');
    const storedHost = localStorage.getItem('rapidapi_host');
    const storedUrl = localStorage.getItem('rapidapi_url');
    const storedHistory = localStorage.getItem('translation_history');

    if (storedKey) setApiKey(storedKey);
    if (storedHost) setApiHost(storedHost);
    if (storedUrl) setApiUrl(storedUrl);
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save config to local storage
  const saveSettings = () => {
    localStorage.setItem('rapidapi_key', apiKey);
    localStorage.setItem('rapidapi_host', apiHost);
    localStorage.setItem('rapidapi_url', apiUrl);
    setShowSettings(false);
  };

  // Reset settings to default
  const resetSettings = () => {
    const defaultHost = 'google-translate1.p.rapidapi.com';
    const defaultUrl = 'https://google-translate1.p.rapidapi.com/language/translate/v2';
    setApiKey('');
    setApiHost(defaultHost);
    setApiUrl(defaultUrl);
    localStorage.removeItem('rapidapi_key');
    localStorage.setItem('rapidapi_host', defaultHost);
    localStorage.setItem('rapidapi_url', defaultUrl);
  };

  // Perform translation
  const handleTranslate = useCallback(async (textToTranslate = sourceText, langCode = targetLang) => {
    const trimmedText = textToTranslate.trim();
    if (!trimmedText) {
      setTranslatedText('');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (apiKey) {
        // Mode A: RapidAPI Request (e.g. Google Translate)
        const requestBody = new URLSearchParams();
        requestBody.append('q', trimmedText);
        requestBody.append('target', langCode);
        requestBody.append('source', 'en');

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'content-type': 'application/x-www-form-urlencoded',
            'x-rapidapi-key': apiKey,
            'x-rapidapi-host': apiHost,
          },
          body: requestBody,
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || `RapidAPI returned status ${response.status}`);
        }

        const data = await response.json();
        // Handle Google Translate standard response schema
        const translation = data?.data?.translations?.[0]?.translatedText || data?.translations?.[0]?.translatedText || '';
        
        if (!translation) {
          throw new Error('Translation data not found in RapidAPI response');
        }

        // Decode HTML entities (Google Translate sometimes returns &quot;, &#39;, etc.)
        const txt = document.createElement('textarea');
        txt.innerHTML = translation;
        const decodedTranslation = txt.value;

        setTranslatedText(decodedTranslation);
        saveToHistory(trimmedText, decodedTranslation, langCode);
      } else {
        // Mode B: Public API fallback (MyMemory API)
        const response = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmedText)}&langpair=en|${langCode}`
        );

        if (!response.ok) {
          throw new Error(`MyMemory API returned status ${response.status}`);
        }

        const data = await response.json();
        const translation = data?.responseData?.translatedText || '';
        
        if (!translation) {
          throw new Error('Translation data not found in MyMemory response');
        }

        setTranslatedText(translation);
        saveToHistory(trimmedText, translation, langCode);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during translation. Check settings/API key.');
    } finally {
      setIsLoading(false);
    }
  }, [sourceText, targetLang, apiKey, apiHost, apiUrl]);

  // Trigger translation when target language changes or when translate button clicked
  useEffect(() => {
    if (sourceText.trim()) {
      const delayDebounceFn = setTimeout(() => {
        handleTranslate();
      }, 800); // Debounce to avoid hitting APIs too frequently as user types

      return () => clearTimeout(delayDebounceFn);
    } else {
      setTranslatedText('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetLang, sourceText]);

  // Save history helper
  const saveToHistory = (source, target, lang) => {
    const langObj = [...FAVORITE_LANGUAGES, ...OTHER_LANGUAGES].find(l => l.code === lang) || { name: lang };
    const newItem = {
      id: Date.now(),
      source,
      target,
      langCode: lang,
      langName: langObj.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setHistory((prev) => {
      const filtered = prev.filter(item => !(item.source.toLowerCase() === source.toLowerCase() && item.langCode === lang));
      const updated = [newItem, ...filtered].slice(0, 5);
      localStorage.setItem('translation_history', JSON.stringify(updated));
      return updated;
    });
  };

  // Clear history
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('translation_history');
  };

  // Copy helper
  const copyText = (text, isSource) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      if (isSource) {
        setSourceCopied(true);
        setTimeout(() => setSourceCopied(false), 2000);
      } else {
        setTargetCopied(true);
        setTimeout(() => setTargetCopied(false), 2000);
      }
    });
  };

  // Speak text using browser Synthesis API
  const speakText = (text, lang) => {
    if (!text) return;
    window.speechSynthesis.cancel(); // Stop active voices
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  };

  // Character limit count
  const CHAR_LIMIT = 2000;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center justify-center gap-3">
          LingoCraft <span className="text-purple-400">Translator</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
          Translate English text into your favorite languages instantly. Runs on {apiKey ? 'RapidAPI' : 'Free Public Engine'}.
        </p>
      </div>

      {/* Settings Panel */}
      <div className="glass-panel rounded-2xl overflow-hidden transition-all duration-300">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full px-6 py-4 flex items-center justify-between text-slate-300 hover:text-white font-semibold text-sm hover:bg-slate-900/40 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Settings className={`w-4 h-4 text-purple-400 ${showSettings ? 'rotate-90' : ''} transition-transform duration-300`} />
            RapidAPI & Endpoint Configuration
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
              apiKey ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-slate-800 text-slate-400'
            }`}>
              {apiKey ? 'RapidAPI Active' : 'Public Fallback (Free)'}
            </span>
          </span>
          {showSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showSettings && (
          <div className="p-6 bg-slate-950/40 border-t border-slate-900 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">RapidAPI Key</label>
                <input
                  type="password"
                  placeholder="Enter your RapidAPI Key here..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm text-slate-200 focus:outline-none focus:border-purple-500/40 transition-all font-mono"
                />
                <span className="text-[10px] text-slate-500 font-medium leading-relaxed block">
                  Leave blank to use the MyMemory translation engine for free without key limits.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">RapidAPI Host</label>
                <input
                  type="text"
                  placeholder="google-translate1.p.rapidapi.com"
                  value={apiHost}
                  onChange={(e) => setApiHost(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm text-slate-200 focus:outline-none focus:border-purple-500/40 transition-all font-mono"
                />
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">RapidAPI Endpoint URL</label>
                <input
                  type="text"
                  placeholder="https://google-translate1.p.rapidapi.com/language/translate/v2"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm text-slate-200 focus:outline-none focus:border-purple-500/40 transition-all font-mono"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 justify-end border-t border-slate-900">
              <button
                onClick={resetSettings}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
              >
                Reset to Defaults
              </button>
              <button
                onClick={saveSettings}
                className="px-4 py-2 text-xs font-bold bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-colors shadow-md"
              >
                Save Configuration
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Translation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        
        {/* Left Card: Input */}
        <div className="glass-panel rounded-2xl flex flex-col justify-between overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 bg-slate-900/30 border-b border-slate-850 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-200">English (Source)</span>
            <span className="text-[11px] text-slate-500 font-semibold tracking-wider uppercase">Auto-Detect</span>
          </div>

          {/* Body */}
          <div className="p-5 flex-grow relative">
            <textarea
              placeholder="Enter text to translate here..."
              value={sourceText}
              maxLength={CHAR_LIMIT}
              onChange={(e) => setSourceText(e.target.value)}
              className="w-full min-h-[200px] h-full bg-transparent border-none focus:outline-none resize-none text-slate-100 placeholder-slate-600 text-base leading-relaxed custom-scrollbar"
            />
          </div>

          {/* Action Bar */}
          <div className="px-5 py-3.5 bg-slate-950/40 border-t border-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakText(sourceText, 'en')}
                disabled={!sourceText}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                title="Speak text"
              >
                <Volume2 className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => copyText(sourceText, true)}
                disabled={!sourceText}
                className={`p-2 rounded-lg transition-all ${
                  sourceCopied 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent'
                }`}
                title="Copy text"
              >
                {sourceCopied ? <Check className="w-4.5 h-4.5" /> : <Copy className="w-4.5 h-4.5" />}
              </button>
            </div>

            <span className="text-[11px] text-slate-500 font-mono font-medium">
              {sourceText.length} / {CHAR_LIMIT}
            </span>
          </div>
        </div>

        {/* Right Card: Output */}
        <div className="glass-panel rounded-2xl flex flex-col justify-between overflow-hidden relative">
          {/* Header */}
          <div className="px-5 py-4 bg-slate-900/30 border-b border-slate-850 flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1.5">
              {/* Favorites Presets */}
              {FAVORITE_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setTargetLang(lang.code)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                    targetLang === lang.code
                      ? 'bg-purple-600/20 text-purple-300 border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                      : 'bg-slate-950/40 text-slate-400 border-slate-850 hover:text-slate-350 hover:bg-slate-950/80'
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>

            {/* Selector Menu */}
            <div className="relative">
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="pl-3 pr-8 py-1.5 rounded-lg text-xs font-bold bg-slate-950/40 border border-slate-850 text-slate-400 hover:text-slate-200 focus:outline-none appearance-none cursor-pointer"
              >
                {!FAVORITE_LANGUAGES.some(l => l.code === targetLang) && (
                  <option value={targetLang}>
                    {OTHER_LANGUAGES.find(l => l.code === targetLang)?.name || targetLang.toUpperCase()}
                  </option>
                )}
                <option disabled className="text-slate-600">-- Choose Other --</option>
                {OTHER_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-950">
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Body */}
          <div className="p-5 flex-grow relative flex flex-col justify-between">
            {isLoading ? (
              <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-[2px] flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-3 bg-slate-900/95 border border-slate-800 p-5 rounded-2xl shadow-xl">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-purple-300 font-bold tracking-wider uppercase animate-pulse">Translating...</span>
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-xs font-medium leading-relaxed">
                {error}
              </div>
            ) : null}

            <textarea
              readOnly
              placeholder="Translation will appear here..."
              value={translatedText}
              className="w-full min-h-[200px] h-full bg-transparent border-none focus:outline-none resize-none text-slate-100 placeholder-slate-650 text-base leading-relaxed custom-scrollbar font-medium"
            />
          </div>

          {/* Action Bar */}
          <div className="px-5 py-3.5 bg-slate-950/40 border-t border-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakText(translatedText, targetLang)}
                disabled={!translatedText}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                title="Speak translation"
              >
                <Volume2 className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => copyText(translatedText, false)}
                disabled={!translatedText}
                className={`p-2 rounded-lg transition-all ${
                  targetCopied 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent'
                }`}
                title="Copy translation"
              >
                {targetCopied ? <Check className="w-4.5 h-4.5" /> : <Copy className="w-4.5 h-4.5" />}
              </button>
            </div>

            <button
              onClick={() => handleTranslate()}
              disabled={!sourceText || isLoading}
              className="px-4 py-1.5 rounded-lg text-xs font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-md disabled:opacity-40 disabled:pointer-events-none glow-btn flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Translate Now
            </button>
          </div>
        </div>
      </div>

      {/* Translation History Section */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <Clock className="w-4.5 h-4.5 text-purple-400" />
            Translation History
          </h2>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-slate-500 hover:text-red-400 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-6 text-center text-slate-500 text-sm italic">
            Your recent translations will be saved here.
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div 
                key={item.id}
                onClick={() => {
                  setSourceText(item.source);
                  setTargetLang(item.langCode);
                  setTranslatedText(item.target);
                }}
                className="p-3.5 rounded-xl bg-slate-950/20 border border-slate-900 hover:bg-slate-950/50 hover:border-slate-850 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="flex-grow space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      {item.langName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">{item.timestamp}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1.5">
                    <p className="text-xs text-slate-400 font-medium line-clamp-1 group-hover:text-slate-300">
                      {item.source}
                    </p>
                    <p className="text-xs text-slate-200 font-bold line-clamp-1 flex items-center gap-1 md:border-l md:border-slate-900 md:pl-4">
                      <ArrowLeftRight className="w-3 h-3 text-purple-500/60 hidden md:inline" />
                      {item.target}
                    </p>
                  </div>
                </div>
                
                <span className="text-[10px] font-bold text-slate-500 group-hover:text-purple-400 transition-colors self-end md:self-center">
                  Click to Restore
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
