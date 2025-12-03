'use client';

import { useState, useRef, useEffect } from 'react';
import { api, AgentResponse } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Send, Bot, User, Loader2, Sparkles, Paperclip, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'agent';
  content: string;
  file?: {
    name: string;
    type: string;
  };
}

export default function AgentPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', content: 'Hello! I am your personal expense agent. You can tell me about your expenses or activities, and I will track them for you.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a PNG, JPG, or PDF file.');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB.');
      return;
    }

    setSelectedFile(file);
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedFile) || loading) return;

    const userMessage = input.trim();
    const currentFile = selectedFile;

    setInput('');
    setSelectedFile(null);

    // Add user message to UI immediately
    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: userMessage,
        file: currentFile ? { name: currentFile.name, type: currentFile.type } : undefined
      }
    ]);

    setLoading(true);

    try {
      // Create FormData if file exists
      let response: { data: AgentResponse };

      if (currentFile) {
        const formData = new FormData();
        formData.append('message', userMessage || 'Processed attached file');
        formData.append('file', currentFile);

        response = await api.post<AgentResponse>('/agent/query', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      } else {
        response = await api.post<AgentResponse>('/agent/query', { message: userMessage });
      }

      setMessages((prev) => [...prev, { role: 'agent', content: response.data.output }]);
    } catch (error) {
      console.error('Failed to query agent:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'agent', content: 'Sorry, I encountered an error processing your request. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-in fade-in duration-500 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Agent Chat</h1>
          <p className="text-muted-foreground">Talk to your AI assistant</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          <Sparkles className="h-4 w-4" />
          <span>AI Active</span>
        </div>
      </div>

      <div className="flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-sm flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/30">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={cn(
                "flex w-full gap-3",
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {msg.role === 'agent' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                  <Bot className="h-5 w-5" />
                </div>
              )}

              <div
                className={cn(
                  "relative max-w-[80%] md:max-w-[70%] rounded-2xl px-5 py-3 shadow-sm text-sm leading-relaxed",
                  msg.role === 'user'
                    ? "bg-primary text-primary-foreground rounded-br-none"
                    : "bg-background text-foreground border border-border rounded-bl-none"
                )}
              >
                {msg.file && (
                  <div className="mb-2 flex items-center gap-2 rounded-md bg-background/10 p-2 text-xs border border-white/20">
                    <Paperclip className="h-3 w-3" />
                    <span className="truncate max-w-[150px]">{msg.file.name}</span>
                  </div>
                )}
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>

              {msg.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex w-full gap-3 justify-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div className="flex max-w-[80%] bg-background border border-border rounded-2xl rounded-bl-none px-5 py-4 shadow-sm items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-background border-t border-border">
          {selectedFile && (
            <div className="mb-2 flex items-center gap-2 rounded-md bg-muted p-2 text-sm w-fit">
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <span className="max-w-[200px] truncate">{selectedFile.name}</span>
              <button
                onClick={() => setSelectedFile(null)}
                className="ml-1 rounded-full p-1 hover:bg-background/50"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <div className="flex space-x-3 max-w-4xl mx-auto">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept="image/png,image/jpeg,image/jpg,application/pdf"
            />

            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="h-12 w-12 rounded-full p-0 shadow-sm border-input"
            >
              <Paperclip className="h-5 w-5 text-muted-foreground" />
            </Button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message... (e.g., 'I spent 500 on lunch')"
              disabled={loading}
              className="flex-1 h-12 rounded-full border border-input bg-background px-6 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm transition-shadow"
            />
            <Button
              onClick={handleSend}
              disabled={loading || (!input.trim() && !selectedFile)}
              className="h-12 w-12 rounded-full p-0 shadow-sm"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
