import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, Send, Loader2, X, MessageSquare, ImagePlus, ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

interface AIChatProps {
  petContext?: {
    type?: string;
    name?: string;
    age?: number;
    weight?: string;
    breed?: string;
  };
}

export function AIChat({ petContext }: AIChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: petContext?.name 
        ? `Hi! I'm your AI pet care assistant. How can I help you take care of ${petContext.name} today?`
        : "Hi! I'm your AI pet care assistant. Ask me anything about your pet's care, nutrition, or behavior!"
    }
  ]);
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: async ({ message, image }: { message: string, image?: string }) => {
      const res = await fetch(api.ai.chat.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, petContext, image }),
      });
      if (!res.ok) throw new Error("Failed to get AI response");
      return res.json() as Promise<{ reply: string }>;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    }
  });

  const handleSend = () => {
    if ((!input.trim() && !selectedImage) || mutation.isPending) return;
    
    const userMessage = input.trim();
    const imageToSend = selectedImage || undefined;
    
    setInput("");
    setSelectedImage(null);
    setMessages(prev => [...prev, { role: "user", content: userMessage, image: imageToSend }]);
    mutation.mutate({ message: userMessage, image: imageToSend });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-24 right-6 w-14 h-14 rounded-full shadow-2xl z-50 transition-all duration-300",
          isOpen ? "scale-0" : "scale-100"
        )}
      >
        <MessageSquare className="w-6 h-6" />
      </Button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed inset-x-4 bottom-24 top-20 z-50 max-w-md mx-auto bg-white rounded-3xl shadow-2xl border border-neutral-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between bg-primary text-white">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                <h3 className="font-bold">AI Pet Assistant</h3>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-full"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4" viewportRef={scrollRef}>
              <div className="space-y-4">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex gap-3 max-w-[85%]",
                      m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                      m.role === "user" ? "bg-primary text-white" : "bg-neutral-100 text-primary"
                    )}>
                      {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className="flex flex-col gap-2">
                      {m.image && (
                        <img 
                          src={m.image} 
                          alt="User uploaded" 
                          className="max-w-full rounded-xl border border-neutral-100 shadow-sm"
                        />
                      )}
                      {m.content && (
                        <div className={cn(
                          "p-3 rounded-2xl text-sm leading-relaxed",
                          m.role === "user" 
                            ? "bg-primary text-white rounded-tr-none" 
                            : "bg-neutral-100 text-foreground rounded-tl-none"
                        )}>
                          {m.content}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {mutation.isPending && (
                  <div className="flex gap-3 mr-auto max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-neutral-100 text-primary flex items-center justify-center">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-neutral-100 p-3 rounded-2xl rounded-tl-none">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t bg-neutral-50 space-y-3">
              {selectedImage && (
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-primary/20 bg-white">
                  <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  accept="image/*"
                  className="hidden"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "rounded-full w-10 h-10 p-0 text-muted-foreground hover:text-primary transition-colors",
                    selectedImage && "text-primary bg-primary/10"
                  )}
                >
                  <ImagePlus className="w-5 h-5" />
                </Button>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask about pet care..."
                  className="rounded-full bg-white border-neutral-200"
                />
                <Button 
                  onClick={handleSend} 
                  disabled={mutation.isPending || (!input.trim() && !selectedImage)}
                  className="rounded-full w-10 h-10 p-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
