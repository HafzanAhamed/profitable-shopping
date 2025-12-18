import { useState } from 'react';

export function ChatBot({ messages, onSend, userName = 'Guest', className = '' }) {
  const [draft, setDraft] = useState('');

  const send = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft('');
  };

  const containerClass = className
    ? `rounded-2xl border border-mist bg-white/95 shadow-floating backdrop-blur-sm flex flex-col ${className}`
    : 'rounded-2xl border border-mist bg-white/95 shadow-floating backdrop-blur-sm flex flex-col h-[520px] max-h-[520px]';

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-mist/70">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-aqua/20 text-aqua grid place-items-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
              <path d="M12 3c-4.97 0-9 3.58-9 8 0 2.48 1.3 4.7 3.38 6.16L6 21l4.07-2.1c.63.12 1.27.18 1.93.18 4.97 0 9-3.58 9-8s-4.03-8-9-8zm-2 7h4a1 1 0 1 1 0 2h-4a1 1 0 1 1 0-2zm-3 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm10 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
            </svg>
          </div>
          <div>
            <p className="font-semibold">Store Assistant</p>
            <p className="text-xs text-ink/60">Chatting as {userName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-ink/60">
          <button
            className="w-8 h-8 rounded-full hover:bg-mist grid place-items-center"
            type="button"
            aria-label="New chat"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <button
            className="w-8 h-8 rounded-full hover:bg-mist grid place-items-center"
            type="button"
            aria-label="Minimize"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <button
            className="w-8 h-8 rounded-full hover:bg-mist grid place-items-center"
            type="button"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6l-12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 px-4 py-3 space-y-3 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-2xl px-3 py-2 text-sm ${
              msg.from === 'bot'
                ? 'bg-mist text-ink/90 w-[95%] shadow-sm'
                : 'bg-ink text-white ml-auto w-[85%]'
            }`}
          >
            {msg.text}
          </div>
        ))}
        <p className="text-[11px] text-ink/50">
          Store Assistant is powered by AI, so surprises and mistakes are possible.
        </p>
      </div>

      <form onSubmit={send} className="px-4 pb-4">
        <div className="rounded-2xl border border-mist/80 bg-white px-3 py-2 flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type your message"
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-xl bg-aqua text-white grid place-items-center hover:bg-aqua/90"
            aria-label="Send"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
              <path d="M4.2 12.1l14.6-7.2c.8-.4 1.7.4 1.3 1.2l-6.6 14.7c-.3.7-1.3.7-1.6 0l-2.2-5-5-2.2c-.7-.3-.7-1.3 0-1.5l.5-.2z" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-ink/50 mt-2">0 / 500</p>
      </form>
    </div>
  );
}
