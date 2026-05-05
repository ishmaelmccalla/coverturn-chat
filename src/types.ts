/**
 * @ishmaelmccalla/coverturn-chat
 * Public type definitions
 */

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface LeadPayload {
  name?: string;
  email?: string;
  phone?: string;
  business?: string;
  page?: string;
  conversation?: ChatMessage[];
}

export interface ChatWidgetProps {
  /**
   * Full URL to your Cloudflare Worker (or any HTTP endpoint) that proxies
   * the Anthropic API. Must accept POST /chat with a JSON body of either
   * `{ message: string, conversation: ChatMessage[] }`
   * or `{ messages: ChatMessage[] }` and return a standard Anthropic
   * messages response (`{ content: [{ type: 'text', text: '...' }] }`).
   */
  endpoint: string;

  /**
   * Optional URL for lead capture. POSTs `LeadPayload` as JSON.
   * Defaults to `${endpoint.replace('/chat', '')}/lead`.
   */
  leadEndpoint?: string;

  /** First message the bot says when the panel opens. */
  greeting?: string;

  /** Suggested prompts shown above the input on first open. */
  suggestions?: string[];

  /** Override the assistant name shown in the header. Default: "Assistant". */
  assistantName?: string;

  /** Show "Made with @ishmaelmccalla/coverturn-chat" footer link. Default: true. */
  showAttribution?: boolean;

  /** Where the floating button sits. Default: 'bottom-right'. */
  position?: 'bottom-right' | 'bottom-left';

  /** Open the panel automatically on mount. Default: false. */
  defaultOpen?: boolean;

  /** Fired when a lead is captured (after the API call succeeds). */
  onLead?: (lead: LeadPayload) => void;

  /** Fired when a message is sent or received. */
  onMessage?: (message: ChatMessage) => void;
}
