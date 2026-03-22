import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Trash2, Clapperboard, User } from 'lucide-react';

export default function ChatbotPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    apiFetch('/chat/history')
      .then(setMessages)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = { role: 'user', content: input, message_id: `temp_${Date.now()}` };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const data = await apiFetch('/chat', {
        method: 'POST',
        body: JSON.stringify({ message: input }),
      });
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.response, message_id: `resp_${Date.now()}` }
      ]);
    } catch (e) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', message_id: `err_${Date.now()}` }
      ]);
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    try {
      await apiFetch('/chat/history', { method: 'DELETE' });
      setMessages([]);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-1">AI Equipment Advisor</p>
          <h1 className="text-3xl sm:text-4xl font-display tracking-tight" data-testid="chatbot-title">CineBot</h1>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" onClick={clearHistory} className="text-muted-foreground rounded-sm" data-testid="clear-chat-btn">
            <Trash2 className="h-4 w-4 mr-1" /> Clear
          </Button>
        )}
      </div>

      {/* Chat Area */}
      <Card className="flex-1 border-border/40 overflow-hidden flex flex-col min-h-0">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          {loading ? (
            <div className="flex justify-center py-10">
              <p className="text-sm text-muted-foreground animate-pulse">Loading chat history...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Clapperboard className="h-12 w-12 text-primary/40 mb-4" strokeWidth={1} />
              <h3 className="font-display text-xl mb-2">Welcome to CineBot</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Ask me anything about filmmaking equipment, cameras, lighting, audio gear, editing software, and more.
              </p>
              <div className="flex flex-wrap gap-2 mt-6 justify-center">
                {['Best camera under $500?', 'Lighting for interviews', 'Free editing software'].map(q => (
                  <Button
                    key={q}
                    variant="outline"
                    size="sm"
                    className="rounded-sm text-xs"
                    onClick={() => { setInput(q); }}
                    data-testid={`suggestion-${q.slice(0, 10).replace(/\s/g, '-')}`}
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <motion.div
                  key={msg.message_id || i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`shrink-0 h-7 w-7 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-primary/20' : 'bg-secondary'}`}>
                      {msg.role === 'user' ? <User className="h-3.5 w-3.5 text-primary" /> : <Clapperboard className="h-3.5 w-3.5 text-primary" />}
                    </div>
                    <div
                      className={`px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary/10 chat-bubble-user'
                          : 'bg-secondary chat-bubble-bot'
                      }`}
                      data-testid={`chat-message-${i}`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              {sending && (
                <div className="flex items-start gap-2">
                  <div className="h-7 w-7 rounded-full bg-secondary flex items-center justify-center">
                    <Clapperboard className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div className="bg-secondary chat-bubble-bot px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <div className="p-4 border-t border-border/40 shrink-0">
          <form onSubmit={sendMessage} className="flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about cameras, lighting, audio..."
              className="rounded-sm flex-1"
              disabled={sending}
              data-testid="chat-input"
            />
            <Button
              type="submit"
              disabled={!input.trim() || sending}
              className="bg-primary text-primary-foreground rounded-sm px-4"
              data-testid="chat-send-btn"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-[10px] text-muted-foreground mt-2 font-mono text-center">
            Powered by Gemini 3 Flash
          </p>
        </div>
      </Card>
    </div>
  );
}
