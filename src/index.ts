/**
 * @ishmaelmccalla/coverturn-chat
 * A floating AI chatbot widget in React.
 *
 * Bring your own Cloudflare Worker (or any HTTP endpoint that proxies the
 * Anthropic API). The widget handles the UI, conversation state, lead
 * capture, and theming. Style it via CSS variables.
 *
 * @example
 * ```tsx
 * import { ChatWidget } from '@ishmaelmccalla/coverturn-chat';
 * import '@ishmaelmccalla/coverturn-chat/styles.css';
 *
 * <ChatWidget
 *   endpoint="https://chatbot.example.com/chat"
 *   greeting="Hi there. Ask me anything about us."
 * />
 * ```
 */

export { ChatWidget } from './ChatWidget';
export type {
  ChatRole,
  ChatMessage,
  LeadPayload,
  ChatWidgetProps,
} from './types';
