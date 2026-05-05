import { useEffect, useRef, useState } from 'react';
import { useChat } from './useChat';
import type { ChatWidgetProps } from './types';
import './styles.css';

export function ChatWidget({
  endpoint,
  leadEndpoint,
  greeting = 'Hi there. Ask me anything.',
  suggestions = [],
  assistantName = 'Assistant',
  showAttribution = true,
  position = 'bottom-right',
  defaultOpen = false,
  onLead,
  onMessage,
}: ChatWidgetProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, pending, error, send, captureLead, reset } = useChat({
    endpoint,
    leadEndpoint,
    onMessage,
    onLead,
  });

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, pending]);

  // Focus input when panel opens
  useEffect(() => {
    if (open && inputRef.current) {
      const t = setTimeout(() => inputRef.current?.focus(), 150);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Trigger lead capture after 3+ exchanges
  useEffect(() => {
    if (!leadSent && !showLeadForm && messages.length >= 6) {
      setShowLeadForm(true);
    }
  }, [messages.length, leadSent, showLeadForm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputRef.current?.value || '';
    send(text);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleLeadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const ok = await captureLead({
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      business: String(formData.get('business') || ''),
    });
    if (ok) {
      setLeadSent(true);
      setShowLeadForm(false);
    }
  };

  return (
    <div className={`ctc-root ctc-${position}`} data-open={open ? 'true' : 'false'}>
      {/* Floating button */}
      <button
        type="button"
        className="ctc-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        aria-expanded={open}
      >
        {open ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 7 Q4 4 7 4 H17 Q20 4 20 7 V14 Q20 17 17 17 H11 L7 20 V17 Q4 17 4 14 Z"
              fill="currentColor"
            />
          </svg>
        )}
      </button>

      {/* Chat panel */}
      <div className="ctc-panel" role="dialog" aria-label={`Chat with ${assistantName}`}>
        <header className="ctc-header">
          <div className="ctc-header-info">
            <span className="ctc-status-dot" aria-hidden="true" />
            <span className="ctc-header-name">{assistantName}</span>
          </div>
          <button
            type="button"
            className="ctc-header-action"
            onClick={() => {
              reset();
              setShowLeadForm(false);
              setLeadSent(false);
            }}
            aria-label="Restart conversation"
          >
            ↺
          </button>
        </header>

        <div className="ctc-messages" ref={scrollRef}>
          {/* Greeting */}
          <div className="ctc-msg ctc-msg-assistant">{greeting}</div>

          {/* Suggestion chips on first open */}
          {messages.length === 0 && suggestions.length > 0 && (
            <div className="ctc-suggestions">
              {suggestions.map((s) => (
                <button
                  type="button"
                  key={s}
                  className="ctc-suggestion"
                  onClick={() => send(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Conversation */}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`ctc-msg ctc-msg-${m.role}`}
            >
              {m.content}
            </div>
          ))}

          {/* Pending indicator */}
          {pending && (
            <div className="ctc-msg ctc-msg-assistant ctc-msg-pending" aria-label="Assistant is typing">
              <span className="ctc-dot" />
              <span className="ctc-dot" />
              <span className="ctc-dot" />
            </div>
          )}

          {/* Error */}
          {error && <div className="ctc-error" role="alert">{error}</div>}

          {/* Lead form */}
          {showLeadForm && !leadSent && (
            <form className="ctc-lead-form" onSubmit={handleLeadSubmit}>
              <p className="ctc-lead-label">
                Want a follow-up? Drop your details and we'll get back to you.
              </p>
              <input name="name" placeholder="Your name" required />
              <input name="email" type="email" placeholder="Email" required />
              <input name="phone" type="tel" placeholder="Phone (optional)" />
              <input name="business" placeholder="Business (optional)" />
              <div className="ctc-lead-actions">
                <button type="button" className="ctc-btn-text" onClick={() => setShowLeadForm(false)}>
                  Skip
                </button>
                <button type="submit" className="ctc-btn-primary">Send</button>
              </div>
            </form>
          )}

          {leadSent && (
            <div className="ctc-msg ctc-msg-assistant ctc-msg-success">
              Thanks. We'll be in touch soon.
            </div>
          )}
        </div>

        <form className="ctc-input-row" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            placeholder="Type your message..."
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button type="submit" className="ctc-send" disabled={pending} aria-label="Send message">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M3 12 L21 4 L17 21 L12 14 L3 12 Z"
                fill="currentColor"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>

        {showAttribution && (
          <footer className="ctc-attribution">
            <a
              href="https://github.com/ishmaelmccalla/coverturn-chat"
              target="_blank"
              rel="noopener noreferrer"
            >
              Made with @ishmaelmccalla/coverturn-chat
            </a>
          </footer>
        )}
      </div>
    </div>
  );
}
