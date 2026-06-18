import React, { useState, useCallback, useEffect } from 'react';
import { Copy, Check, RefreshCw, History, Trash2, ShieldCheck, HelpCircle } from 'lucide-react';

export default function StringGenerator() {
  // 1. useState hooks
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [generatedString, setGeneratedString] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);

  // 2. useCallback hook to generate a random string
  const generateString = useCallback(() => {
    const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let allowedChars = '';
    if (includeUppercase) allowedChars += uppercaseChars;
    if (includeLowercase) allowedChars += lowercaseChars;
    if (includeNumbers) allowedChars += numberChars;
    if (includeSymbols) allowedChars += symbolChars;

    if (!allowedChars) {
      setGeneratedString('Select at least one character set!');
      return;
    }

    let result = '';
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    
    for (let i = 0; i < length; i++) {
      result += allowedChars.charAt(array[i] % allowedChars.length);
    }

    setGeneratedString(result);
    
    // Add to history
    setHistory((prev) => {
      const updated = [result, ...prev.filter(x => x !== result)].slice(0, 10);
      localStorage.setItem('string_history', JSON.stringify(updated));
      return updated;
    });
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  // 3. useCallback hook for copy functionality
  const copyToClipboard = useCallback((text) => {
    if (!text || text.includes('Select at least one')) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, []);

  // 4. useEffect to load history and generate initial string on mount
  useEffect(() => {
    // Load history
    const storedHistory = localStorage.getItem('string_history');
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error('Failed to parse history from localStorage', e);
      }
    }

    // Generate initial string
    generateString();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run ONLY on mount

  // Clear history function
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('string_history');
  };

  // Calculate password strength
  const calculateStrength = () => {
    let checkedCount = 0;
    if (includeUppercase) checkedCount++;
    if (includeLowercase) checkedCount++;
    if (includeNumbers) checkedCount++;
    if (includeSymbols) checkedCount++;

    if (length < 8 || checkedCount === 0) return { label: 'Too Weak', color: 'bg-red-500' };
    if (length < 12) {
      if (checkedCount >= 3) return { label: 'Medium', color: 'bg-yellow-500' };
      return { label: 'Weak', color: 'bg-orange-500' };
    }
    if (checkedCount >= 3) return { label: 'Strong', color: 'bg-emerald-500' };
    return { label: 'Medium', color: 'bg-yellow-500' };
  };

  const strength = calculateStrength();

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
          Secure String & Password Generator
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
          Generate cryptographically secure random strings using browser APIs. Fully customizable and instant.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Control Panel */}
        <div className="md:col-span-7 glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              Generator Settings
            </h2>

            {/* Length Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 font-medium">String Length</span>
                <span className="text-purple-400 font-bold bg-purple-500/10 px-2.5 py-0.5 rounded-md border border-purple-500/20">
                  {length} Characters
                </span>
              </div>
              <input
                type="range"
                min="6"
                max="64"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500 focus:outline-none"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                <span>6 (Short)</span>
                <span>32</span>
                <span>64 (Secure)</span>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-2">
              <span className="text-sm text-slate-400 font-medium block">Character Customization</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-850 cursor-pointer select-none transition-all duration-150">
                  <input
                    type="checkbox"
                    checked={includeUppercase}
                    onChange={(e) => setIncludeUppercase(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 bg-slate-900 border-slate-700 focus:ring-purple-500"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-200">Uppercase Letters</span>
                    <span className="text-[10px] text-slate-500">A-Z</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-850 cursor-pointer select-none transition-all duration-150">
                  <input
                    type="checkbox"
                    checked={includeLowercase}
                    onChange={(e) => setIncludeLowercase(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 bg-slate-900 border-slate-700 focus:ring-purple-500"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-200">Lowercase Letters</span>
                    <span className="text-[10px] text-slate-500">a-z</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-850 cursor-pointer select-none transition-all duration-150">
                  <input
                    type="checkbox"
                    checked={includeNumbers}
                    onChange={(e) => setIncludeNumbers(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 bg-slate-900 border-slate-700 focus:ring-purple-500"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-200">Numbers</span>
                    <span className="text-[10px] text-slate-500">0-9</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-850 cursor-pointer select-none transition-all duration-150">
                  <input
                    type="checkbox"
                    checked={includeSymbols}
                    onChange={(e) => setIncludeSymbols(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 bg-slate-900 border-slate-700 focus:ring-purple-500"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-200">Special Symbols</span>
                    <span className="text-[10px] text-slate-500">!@#$%^&amp;*()</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Password Strength Indicator */}
            {generatedString && !generatedString.includes('Select at least') && (
              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-850 flex items-center justify-between text-sm">
                <span className="text-slate-400 font-medium">Estimated Strength:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-200">{strength.label}</span>
                  <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${strength.color}`} style={{ width: strength.label === 'Strong' ? '100%' : strength.label === 'Medium' ? '60%' : '25%' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={generateString}
            className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:from-purple-500 hover:to-pink-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 glow-btn flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            Generate String
          </button>
        </div>

        {/* Right Output & History Panel */}
        <div className="md:col-span-5 space-y-6 flex flex-col">
          {/* Main Output Box */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <span className="text-sm text-slate-400 font-medium block">Generated Output</span>
            <div className="relative flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-950 border border-slate-850/80">
              <span className="text-slate-100 font-mono text-base break-all select-all font-medium pr-10">
                {generatedString}
              </span>
              <button
                onClick={() => copyToClipboard(generatedString)}
                disabled={!generatedString || generatedString.includes('Select at least')}
                className={`absolute right-3 p-2 rounded-lg transition-all ${
                  copied
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* History Panel */}
          <div className="glass-panel p-6 rounded-2xl flex-grow flex flex-col justify-between min-h-[260px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                  <History className="w-4.5 h-4.5 text-purple-400" />
                  Recent Generator History
                </h2>
                {history.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="text-slate-500 hover:text-red-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-sm flex flex-col items-center gap-2">
                  <HelpCircle className="w-8 h-8 text-slate-700" />
                  <span>No strings generated yet.</span>
                </div>
              ) : (
                <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {history.map((str, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-950/30 border border-slate-850 hover:bg-slate-950/60 transition-all group"
                    >
                      <span className="text-xs font-mono text-slate-300 break-all select-all font-medium pr-4">
                        {str}
                      </span>
                      <button
                        onClick={() => copyToClipboard(str)}
                        className="p-1 rounded text-slate-500 hover:bg-slate-900 hover:text-purple-400 opacity-0 group-hover:opacity-100 transition-all"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="text-[10px] text-slate-500 font-medium italic pt-4 mt-auto border-t border-slate-850/50">
              Note: History is saved locally in your browser.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
