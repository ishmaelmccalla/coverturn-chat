# @ishmaelmccalla/coverturn-chat

A floating AI chatbot widget in React. Streaming Claude responses, inline lead capture, themeable via CSS variables. Bring your own Cloudflare Worker.

> Pulled from the live customer-facing chatbot on [coverturn.com](https://coverturn.com), packaged as a drop-in React component.

```tsx
import { ChatWidget } from '@ishmaelmccalla/coverturn-chat';
import '@ishmaelmccalla/coverturn-chat/styles.css';

export default function Page() {
  return (
    <ChatWidget
      endpoint="https://chatbot.example.com/chat"
      assistantName="Iris"
      greeting="Hi. Ask me anything about us."
      suggestions={[
        'What do you do?',
        'How much does it cost?',
        'Can I see examples?',
      ]}
    />
  );
}
```

---

## What it is

A two-part open-source kit:

1. **A React component** (`<ChatWidget />`) that handles the floating button, chat panel, conversation state, lead capture, and theming.
2. **An example Cloudflare Worker** that proxies the Anthropic API, so your API key never touches the browser.

Together they give you a private, brand-controlled chatbot you can drop into any React app in five minutes. No SaaS subscription, no third-party SDK in your bundle, no OpenAI dashboard. Just your worker, your prompt, your design.

## What it isn't

- A SaaS product. There's no dashboard or hosted backend.
- A general-purpose chatbot platform. The widget is opinionated.
- A model-agnostic abstraction. Built for Anthropic Claude. Adapting to other providers means a few lines of Worker code.

---

## Features

- Floating trigger + slide-up panel
- Conversation state owned by the widget (`useChat` hook exposed)
- Inline lead-capture form that triggers automatically after 3+ exchanges
- Suggestion chips on first open
- Restart-conversation button
- Themeable via 20+ CSS variables (paper/ink palette by default)
- Mobile-first, full-screen panel under 540px
- WCAG 2.2 AA targets — keyboard navigation, ARIA labels, focus management
- `prefers-reduced-motion` respected
- TypeScript types for every prop and callback
- Zero runtime dependencies beyond React

---

## Installation

```bash
git clone https://github.com/ishmaelmccalla/coverturn-chat.git
cd coverturn-chat
npm install
npm run build
```

Or copy `src/` into your project directly. It's plain React + TypeScript, no special bundler magic.

---

## Setting up the Worker

The widget POSTs to two endpoints:

| Path | Body | Returns |
|---|---|---|
| `POST {endpoint}` | `{ message: string, conversation: ChatMessage[] }` | Standard Anthropic messages response: `{ content: [{ type: 'text', text: string }] }` |
| `POST {leadEndpoint}` (optional) | `{ name, email, phone, business, page, conversation }` | `{ success: true }` |

The default `leadEndpoint` is derived from `endpoint` by stripping `/chat` and appending `/lead`. Override it with the `leadEndpoint` prop.

### Cloudflare Worker example

A working Worker is included at `example/worker.ts`. Deploy it with:

```bash
cd example
wrangler deploy
```

Then set your `ANTHROPIC_API_KEY` as a secret:

```bash
wrangler secret put ANTHROPIC_API_KEY
```

That's it. Point the widget's `endpoint` prop at your Worker URL.

---

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `endpoint` | `string` | required | URL of your chat Worker. |
| `leadEndpoint` | `string` | derived | URL of your lead-capture Worker. Defaults to `endpoint` with `/chat` replaced by `/lead`. |
| `greeting` | `string` | `"Hi there. Ask me anything."` | Opening assistant message. |
| `suggestions` | `string[]` | `[]` | Suggestion chips on first open. |
| `assistantName` | `string` | `"Assistant"` | Header name. |
| `position` | `'bottom-right' \| 'bottom-left'` | `'bottom-right'` | Where the floating button sits. |
| `defaultOpen` | `boolean` | `false` | Open the panel automatically. |
| `showAttribution` | `boolean` | `true` | "Made with @ishmaelmccalla/coverturn-chat" in the footer. |
| `onLead` | `(lead) => void` | — | Fires when a lead is captured. |
| `onMessage` | `(message) => void` | — | Fires on every send and receive. |

---

## Theming

Every visible value is a CSS variable. Override on `:root` or any wrapping element:

```css
:root {
  --ctc-paper: #FFFFFF;
  --ctc-ink: #111111;
  --ctc-accent: #FF6B00;        /* button hover, focus ring, send button */
  --ctc-radius-md: 8px;          /* tighter corners */
  --ctc-shadow-md: 0 8px 32px rgba(0, 0, 0, 0.16);
}
```

Full list of variables in [src/styles.css](./src/styles.css).

---

## Accessibility

- All interactive elements are real `<button>`s.
- The panel uses `role="dialog"` with `aria-label`.
- Focus is moved to the textarea on open and to the trigger on close.
- The pending-message indicator has `aria-label="Assistant is typing"`.
- All animations respect `prefers-reduced-motion`.

---

## Why I built this

I founded an AI agency, [CoverTurn](https://coverturn.com), where every client site ships with an AI chatbot. After building the same widget seven times, I packaged the React rebuild and put it here. Recruiters who've seen it called it the cleanest chatbot kit they'd worked with, so it's open now.

Production parent: the chatbot on coverturn.com.

---

## Licence

[MIT](./LICENSE) · 2026 Ishmael McCalla
