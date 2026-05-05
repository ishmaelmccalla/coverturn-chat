import { useCallback, useState } from 'react';
import type { ChatMessage, LeadPayload } from './types';

interface UseChatOptions {
  endpoint: string;
  leadEndpoint?: string;
  onMessage?: (message: ChatMessage) => void;
  onLead?: (lead: LeadPayload) => void;
}

/**
 * Owns the conversation state and the network calls.
 * Matches the protocol used by the CoverTurn chatbot Worker:
 *   POST {endpoint}    body: { message, conversation } -> { content: [{ type: 'text', text }] }
 *   POST {leadEndpoint} body: LeadPayload              -> { success: true }
 */
export function useChat({ endpoint, leadEndpoint, onMessage, onLead }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || pending) return;

      const userMsg: ChatMessage = { role: 'user', content: trimmed };
      const next = [...messages, userMsg];
      setMessages(next);
      onMessage?.(userMsg);
      setPending(true);
      setError(null);

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            conversation: messages,
          }),
        });

        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }

        const data = await res.json();
        // Standard Anthropic response shape
        const text =
          (Array.isArray(data?.content) &&
            data.content.find((c: { type: string }) => c.type === 'text')?.text) ||
          data?.message ||
          data?.text ||
          '';

        if (!text) {
          throw new Error('Empty response from server');
        }

        const assistantMsg: ChatMessage = { role: 'assistant', content: text };
        setMessages((prev) => [...prev, assistantMsg]);
        onMessage?.(assistantMsg);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Something went wrong';
        setError(message);
      } finally {
        setPending(false);
      }
    },
    [endpoint, messages, pending, onMessage],
  );

  const captureLead = useCallback(
    async (lead: Omit<LeadPayload, 'conversation' | 'page'>) => {
      const url =
        leadEndpoint ||
        endpoint.replace(/\/chat\/?$/, '') + '/lead';

      const payload: LeadPayload = {
        ...lead,
        conversation: messages,
        page: typeof window !== 'undefined' ? window.location.pathname : undefined,
      };

      try {
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        onLead?.(payload);
        return true;
      } catch {
        return false;
      }
    },
    [endpoint, leadEndpoint, messages, onLead],
  );

  const reset = useCallback(() => {
    setMessages([]);
    setError(null);
    setPending(false);
  }, []);

  return { messages, pending, error, send, captureLead, reset };
}
