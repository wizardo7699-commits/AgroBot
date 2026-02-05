import { useContext, useEffect, useState } from 'react';
import ChatInterface from '../components/ChatInterface';
import { LogOut, MessageSquare, Plus, Menu, X, ArrowLeft, Trash2 } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getChats, createChat, deleteChat } from '../services/api';

interface ChatSession {
    _id: string;
    title: string;
    updatedAt: string;
}

function Chat() {
    const { logout, user } = useContext(AuthContext) || {};
    const navigate = useNavigate();
    const { chatId } = useParams();

    const [chats, setChats] = useState<ChatSession[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Fetch chat history
    useEffect(() => {
        loadChats();
    }, [chatId]); // Reload list when changing chats to update order/titles potentially

    const loadChats = async () => {
        try {
            const data = await getChats();
            setChats(data);
        } catch (error) {
            console.error("Failed to load chat history:", error);
        }
    };

    const handleNewChat = async () => {
        try {
            const newChat = await createChat();
            navigate(`/chat/${newChat._id}`);
            setIsSidebarOpen(false); // Close sidebar on mobile
        } catch (error) {
            console.error("Failed to create new chat:", error);
        }
    };

    const handleDeleteChat = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); // Prevent navigation when clicking delete
        if (!window.confirm("Are you sure you want to delete this chat?")) return;

        try {
            await deleteChat(id);
            setChats(prev => prev.filter(chat => chat._id !== id));

            // If we deleted the current chat, navigate away
            if (id === chatId) {
                navigate('/dashboard');
            }
        } catch (error) {
            console.error("Failed to delete chat:", error);
        }
    };

    const handleLogout = () => {
        if (logout) logout();
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar (Chat History) */}
            <aside
                className={`
                    fixed md:static inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out flex flex-col
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                `}
            >
                <div className="p-4 flex items-center justify-between border-b border-gray-800">
                    <Link to="/dashboard" className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors">
                        <ArrowLeft size={20} />
                        <span className="font-bold text-lg">Dashboard</span>
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-4">
                    <button
                        onClick={handleNewChat}
                        className="w-full bg-agro-green hover:bg-green-700 text-white py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors border border-green-600 shadow-md font-medium"
                    >
                        <Plus size={20} />
                        New Chat
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                    {/* History Items */}
                    <div className="px-2 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Recent Chats
                    </div>
                    {chats.length === 0 ? (
                        <div className="text-gray-500 text-center text-sm py-4">No history yet</div>
                    ) : (
                        chats.map((chat) => (
                            <div
                                className={`w-full flex items-center justify-between p-3 rounded-lg group transition-colors ${chat._id === chatId
                                    ? 'bg-gray-800 text-white border-l-4 border-agro-green'
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                                    }`}
                            >
                                <button
                                    onClick={() => {
                                        navigate(`/chat/${chat._id}`);
                                        setIsSidebarOpen(false);
                                    }}
                                    className="flex items-center gap-3 flex-1 min-w-0" // min-w-0 for truncate to work
                                >
                                    <MessageSquare size={18} className="flex-shrink-0" />
                                    <span className="truncate text-sm text-left">{chat.title || 'New Chat'}</span>
                                </button>
                                <button
                                    onClick={(e) => handleDeleteChat(e, chat._id)}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                                    title="Delete Chat"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t border-gray-800 bg-gray-900 p-4">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-agro-green flex items-center justify-center text-white font-bold">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="font-medium text-sm truncate">{user?.name}</p>
                            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors text-sm pl-1"
                    >
                        <LogOut size={16} />
                        Log out
                    </button>
                </div>
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col h-full w-full bg-white relative">
                {/* Mobile Header */}
                <header className="bg-white border-b p-4 flex items-center justify-between md:hidden">
                    <div className="flex items-center gap-2">
                        <button onClick={toggleSidebar} className="text-gray-600 hover:text-agro-green">
                            <Menu size={24} />
                        </button>
                        <span className="font-bold text-gray-800">AgroBot</span>
                    </div>
                </header>

                <div className="flex-1 overflow-hidden relative">
                    <ChatInterface
                        chatId={chatId}
                        onNewMessage={loadChats}
                        onChatCreated={(newChatId) => navigate(`/chat/${newChatId}`)}
                    />
                </div>
            </main>
        </div>
    );
}

export default Chat;
