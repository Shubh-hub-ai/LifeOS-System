import { useState, useRef, useEffect } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { Input } from "@/components/ui/input";
import { BrainCircuit, Send, Loader2, Bot, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { api } from "@shared/routes";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Greetings. I am your Future Planner Oracle. I have access to your goals and metrics. How can I assist in optimizing your trajectory today?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      // Create conversation first if not exists (simplified for MVP: using a single conv)
      // For this demo, we'll assume a conversation ID of 1 or create it
      // In a real app, you'd manage conversation IDs
      
      // Using the Chat integration we set up
      // 1. Create message
      // 2. Stream response
      
      // NOTE: Since I can't easily see the conversation ID from here without extra state,
      // I'll create a new conversation for each session or use a hardcoded one for MVP demo
      // In production: fetch conversations list first.
      
      // Let's assume we create a new conversation for this session:
      const convRes = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Future Planning Session" }),
        credentials: "include"
      });
      const conv = await convRes.json();
      
      const res = await fetch(`/api/conversations/${conv.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMsg }),
        credentials: "include"
      });

      if (!res.ok) throw new Error("Failed to send message");

      // Handle SSE
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMsg = "";
      
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                assistantMsg += data.content;
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1].content = assistantMsg;
                  return newMsgs;
                });
              }
            } catch (e) {
              console.error("Error parsing chunk", e);
            }
          }
        }
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to communicate with Oracle.", variant: "destructive" });
      setMessages(prev => prev.slice(0, -1)); // Remove empty assistant message
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col rounded-2xl glass-panel border border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-black/20 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <BrainCircuit className="w-6 h-6 text-primary animate-pulse" />
        </div>
        <div>
          <h2 className="font-display font-bold text-lg">ORACLE INTERFACE</h2>
          <p className="text-xs text-muted-foreground font-mono">GPT-5.1 ENHANCED</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === "user" ? "bg-secondary/20 text-secondary" : "bg-primary/20 text-primary"
              }`}>
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`p-4 rounded-2xl max-w-[80%] text-sm leading-relaxed ${
                msg.role === "user" 
                  ? "bg-secondary/10 border border-secondary/20 text-foreground rounded-tr-sm" 
                  : "bg-primary/5 border border-primary/10 text-muted-foreground rounded-tl-sm"
              }`}>
                {msg.content || <span className="animate-pulse">Thinking...</span>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-white/5 bg-black/20">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Query the oracle about your future..."
            disabled={isLoading}
            className="bg-black/20 border-white/10 focus-visible:ring-primary/50"
          />
          <NeonButton type="submit" disabled={isLoading || !input.trim()} className="w-12 px-0">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </NeonButton>
        </form>
      </div>
    </div>
  );
}
