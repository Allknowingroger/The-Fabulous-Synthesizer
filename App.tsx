import React, { useState, useCallback, useRef, useEffect } from 'react';
import { generateFabulousChapter } from './services/geminiService';
import { Sparkles, Send, BookOpen, RefreshCw, History } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatHistoryItem {
  input: string;
  response: string;
  timestamp: number;
}

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleGenerate = useCallback(async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setCurrentResponse(null);

    try {
      const response = await generateFabulousChapter(inputText);
      setCurrentResponse(response);
      
      setHistory(prev => [
        {
          input: inputText,
          response,
          timestamp: Date.now()
        },
        ...prev
      ]);
      
    } catch (error) {
      console.error("Generation failed:", error);
      setCurrentResponse("# Error, Honey!\nSomething went absolutely wrong with the vibes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [inputText]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  useEffect(() => {
    if (currentResponse && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentResponse]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputText]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex flex-col items-center p-4 sm:p-6 md:p-8">
      
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-pink-500 to-violet-600 rounded-2xl shadow-lg rotate-3 hover:rotate-0 transition-all duration-300">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">
              FabSynth
            </h1>
            <p className="text-sm text-gray-500 font-medium">Serve the story, honey.</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-4xl flex flex-col gap-6">
        
        {/* Output Display */}
        {currentResponse ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 p-8 min-h-[400px] animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500"></div>
            <div className="prose prose-lg prose-pink max-w-none markdown-body">
              <ReactMarkdown>{currentResponse}</ReactMarkdown>
            </div>
            <div ref={bottomRef} />
          </div>
        ) : (
          <div className="bg-white/60 backdrop-blur-md rounded-3xl border border-white/40 p-12 text-center flex flex-col items-center justify-center min-h-[300px] text-gray-400">
            <BookOpen className="w-16 h-16 mb-4 text-purple-300 opacity-50" />
            <p className="text-lg">Darling, the page is blank! Give me some tea to spill.</p>
          </div>
        )}

        {/* Input Area */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-white rounded-2xl shadow-xl flex items-end p-2 gap-2">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What's the topic today, gorgeous? (e.g., 'The history of coffee' or 'Quantum Physics')"
              className="w-full bg-transparent text-gray-800 placeholder-gray-400 p-4 text-lg outline-none resize-none max-h-48 overflow-y-auto rounded-xl"
              rows={1}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !inputText.trim()}
              className={`p-4 rounded-xl flex items-center justify-center transition-all duration-300 mb-1 mr-1
                ${isLoading || !inputText.trim() 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-lg hover:shadow-pink-500/30 hover:scale-105 active:scale-95'
                }`}
            >
              {isLoading ? (
                <RefreshCw className="w-6 h-6 animate-spin" />
              ) : (
                <Send className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* History Section (Hidden if empty) */}
        {history.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4 text-gray-500 px-2">
              <History className="w-5 h-5" />
              <h2 className="font-semibold uppercase tracking-wider text-sm">The Archives</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {history.slice(1).map((item, idx) => (
                <div key={item.timestamp} className="bg-white/50 hover:bg-white/80 transition-colors p-4 rounded-xl border border-white/20 shadow-sm cursor-pointer" onClick={() => setCurrentResponse(item.response)}>
                  <p className="font-bold text-gray-700 truncate mb-1">"{item.input}"</p>
                  <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleTimeString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
