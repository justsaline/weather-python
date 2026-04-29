import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, RotateCcw, SendHorizontal, Sparkles } from 'lucide-react';
import { useWeatherStore } from '../store/weatherStore';
import { sendChatMessage } from '../utils/api';

const CHIPS = [
  'Will it rain this weekend?',
  'Is it safe to travel today?',
  'What should I pack for 3 days?',
  'Best time to go outside today?',
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      {[0, 1, 2].map(i => (
        <span key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}

export default function AIChatDrawer({ open, onClose }) {
  const { chatHistory, addChatMessage, clearChatHistory, buildWeatherContext } = useWeatherStore();
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, typing]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  async function send(text) {
    const msg = (text ?? input).trim();
    if (!msg) return;
    setInput('');
    addChatMessage({ role: 'user', content: msg });
    setTyping(true);
    try {
      const ctx = buildWeatherContext();
      const data = await sendChatMessage(msg, ctx, chatHistory.slice(-10));
      addChatMessage({ role: 'assistant', content: data.reply });
    } catch (err) {
      addChatMessage({ role: 'assistant', content: `Connection failed: ${err.message}. Please ensure your backend is running on port 8000 and your GEMINI_API_KEY is in backend/.env.` });
    } finally {
      setTyping(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      {open && <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onClose} />}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-[360px] max-w-full bg-white dark:bg-[#1c1c1e] border-l border-black/5 dark:border-white/8 shadow-2xl z-50 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-black/5 dark:border-white/8">
          <h2 className="flex items-center gap-2 font-semibold text-primary">
            <Sparkles size={16} className="text-blue-500" /> Weather App AI
          </h2>
          <div className="flex items-center gap-2">
            <button onClick={clearChatHistory} title="Clear chat" className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-all">
              <RotateCcw size={15} className="text-secondary" />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-all">
              <X size={17} className="text-secondary" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {chatHistory.length === 0 && !typing && (
            <div className="flex flex-col gap-3">
              <p className="text-center text-sm text-secondary mt-4">Ask me anything about the weather ✨</p>
              <div className="flex flex-col gap-2 mt-2">
                {CHIPS.map(c => (
                  <button key={c} onClick={() => send(c)}
                    className="text-left text-sm px-4 py-2.5 rounded-xl border border-blue-500/25 bg-blue-500/8 text-blue-600 dark:text-blue-400 hover:bg-blue-500/15 transition-all">
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chatHistory.map((msg, i) => (
            <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              {msg.role === 'assistant' && <span className="text-lg flex-shrink-0 self-end">✨</span>}
              <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white rounded-br-sm'
                  : 'bg-gray-100 dark:bg-[#2c2c2e] text-gray-800 dark:text-white rounded-bl-sm'
              }`}>
                {msg.role === 'assistant' ? (
                  <ReactMarkdown
                    components={{
                      p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                      strong: ({ node, ...props }) => <strong className="font-bold font-semibold" {...props} />,
                      em: ({ node, ...props }) => <em className="italic" {...props} />,
                      ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 last:mb-0" {...props} />,
                      ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 last:mb-0" {...props} />,
                      li: ({ node, ...props }) => <li className="mb-1" {...props} />
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex gap-2">
              <span className="text-lg">✨</span>
              <div className="bg-gray-100 dark:bg-[#2c2c2e] rounded-2xl rounded-bl-sm">
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-black/5 dark:border-white/8">
          <form onSubmit={e => { e.preventDefault(); send(); }} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about the weather..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-sm text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
            />
            <button type="submit" disabled={!input.trim() || typing}
              className="p-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all">
              <SendHorizontal size={16} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
