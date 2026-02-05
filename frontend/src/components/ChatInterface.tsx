import { useState, useRef, useEffect } from 'react';
import { Send, Sprout, Loader2, User, Bot } from 'lucide-react';
import { sendChat, getChatById } from '../services/api';

interface ChatInterfaceProps {
    chatId?: string;
    onNewMessage?: () => void;
    onChatCreated?: (newChatId: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ chatId, onNewMessage, onChatCreated }) => {
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Load messages when chatId changes
    useEffect(() => {
        if (chatId) {
            loadMessages(chatId);
        } else {
            // Reset for new chat
            setMessages([{
                type: 'bot',
                content: "Hello! I am AgroBot. Ask me anything about crop cultivation, soil, or pest control.",
                sources: []
            }]);
        }
    }, [chatId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadMessages = async (id: string) => {
        setLoading(true);
        try {
            const chat = await getChatById(id);
            // Transform backend messages to UI format
            const uiMessages = chat.messages.map((m: any) => ({
                type: m.sender === 'user' ? 'user' : 'bot',
                content: m.text,
                sources: [] // Sources are not currently stored per message in simplified schema, or could be added
            }));

            // If empty (just created), show optional welcome
            if (uiMessages.length === 0) {
                setMessages([{
                    type: 'bot',
                    content: "Hello! I am AgroBot. Ask me anything about crop cultivation, soil, or pest control.",
                    sources: []
                }]);
            } else {
                setMessages(uiMessages);
            }
        } catch (error) {
            console.error("Failed to load messages", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { type: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const data = await sendChat(userMsg.content, chatId);
            const botMsg = {
                type: 'bot',
                content: data.reply,
                sources: data.sources || []
            };
            setMessages(prev => [...prev, botMsg]);

            // Notify parent to refresh list (e.g. title update)
            if (onNewMessage) onNewMessage();

            // If we started a new chat, notify parent to switch URL
            if (!chatId && data.chatId && onChatCreated) {
                onChatCreated(data.chatId);
            }

        } catch (error) {
            const errorMsg = {
                type: 'bot',
                content: "Sorry, I encountered an error connecting to the server. Please check if the backend is running.",
                sources: []
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full h-[600px] md:h-full">
            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex max-w-[85%] md:max-w-[75%] ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                            {/* Avatar */}
                            <div className={`p-2 rounded-full flex-shrink-0 ${msg.type === 'user' ? 'bg-blue-500' : 'bg-green-600'} text-white shadow-sm`}>
                                {msg.type === 'user' ? <User size={18} /> : <Sprout size={18} />}
                            </div>

                            {/* Bubble */}
                            <div className={`p-3 md:p-4 rounded-2xl shadow-sm whitespace-pre-wrap ${msg.type === 'user'
                                ? 'bg-blue-600 text-white rounded-tr-none'
                                : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                                }`}>
                                <p className="text-sm md:text-base leading-relaxed">{msg.content}</p>

                                {/* Sources */}
                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="mt-3 pt-2 border-t border-gray-100 text-xs opacity-70">
                                        <p className="font-semibold mb-1">Sources:</p>
                                        <ul className="list-disc pl-4 space-y-0.5">
                                            {msg.sources.map((src: string, i: number) => (
                                                <li key={i}>{src}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="flex justify-start">
                        <div className="flex items-start gap-3">
                            <div className="p-2 rounded-full bg-green-600 text-white">
                                <Bot size={18} />
                            </div>
                            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2">
                                <Loader2 className="animate-spin text-green-600" size={18} />
                                <span className="text-sm text-gray-500">AgroBot is thinking...</span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
                <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-full border border-gray-200 focus-within:ring-2 focus-within:ring-green-500 transition-all">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about crops, fertilizers, or diseases..."
                        className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-gray-700 placeholder-gray-400"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className={`p-3 rounded-full text-white transition-all ${loading || !input.trim()
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 shadow-md'
                            }`}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatInterface;
