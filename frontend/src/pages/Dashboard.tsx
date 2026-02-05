import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquarePlus, History, LogOut } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { createChat } from '../services/api';

function Dashboard() {
    const { user, logout } = useContext(AuthContext) || {};
    const navigate = useNavigate();

    const handleNewChat = async () => {
        try {
            const newChat = await createChat();
            navigate(`/chat/${newChat._id}`);
        } catch (error) {
            console.error("Failed to create new chat:", error);
            // Fallback to generic chat page if creation fails
            navigate('/chat');
        }
    };

    const handleLogout = () => {
        if (logout) logout();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center">
                        <span className="text-xl font-bold text-gray-800">AgroBot</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center text-gray-600 hover:text-red-600 transition-colors"
                    >
                        <LogOut size={18} className="mr-2" />
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name || 'Farmer'}! 👋</h1>
                    <p className="mt-2 text-gray-600">What would you like to do today?</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {/* Start New Chat Card */}
                    <button
                        type="button"
                        onClick={handleNewChat}
                        className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition-all text-left flex flex-col items-start"
                    >
                        <div className="bg-green-100 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
                            <MessageSquarePlus size={32} className="text-agro-green" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Chat with AgroBot</h2>
                        <p className="text-gray-500">
                            Ask questions about crops, pests, soil, or weather. Get instant AI-powered answers.
                        </p>
                        <div className="mt-6 text-agro-green font-semibold flex items-center group-hover:underline">
                            Start New Conversation &rarr;
                        </div>
                    </button>

                    {/* View Previous Chats Card */}
                    <Link
                        to="/chat"
                        className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition-all flex flex-col items-start"
                    >
                        <div className="bg-blue-100 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
                            <History size={32} className="text-blue-600" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Previous Chats</h2>
                        <p className="text-gray-500">
                            View your history of consultations and advice. Continue where you left off.
                        </p>
                        <div className="mt-6 text-blue-600 font-semibold flex items-center group-hover:underline">
                            View History &rarr;
                        </div>
                    </Link>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;
