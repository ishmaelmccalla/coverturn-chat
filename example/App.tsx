/**
 * Example demo page for @ishmaelmccalla/coverturn-chat
 *
 * Drop this into a Vite or Next.js app, point endpoint at your worker URL,
 * and you're live.
 */
import { ChatWidget } from '../src';
import '../src/styles.css';

export default function App() {
  return (
    <main style={{ padding: 48, fontFamily: 'system-ui, sans-serif' }}>
      <h1>Demo</h1>
      <p>The chat widget is bottom-right. Click to open.</p>

      <ChatWidget
        endpoint="https://your-worker.example.workers.dev/chat"
        assistantName="Iris"
        greeting="Hi there. Ask me anything about us."
        suggestions={[
          'What do you do?',
          'How much does it cost?',
          'Can I see examples?',
        ]}
        onLead={(lead) => console.log('Lead captured:', lead)}
        onMessage={(m) => console.log('Message:', m)}
      />
    </main>
  );
}
