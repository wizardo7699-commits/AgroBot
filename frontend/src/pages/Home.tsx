import { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import AuthContext from '../context/AuthContext';

function Home() {
    const { user } = useContext(AuthContext) || {};
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-white flex flex-col justify-center items-center text-center p-6">
            <div className="bg-green-100 p-6 rounded-full mb-6 animate-bounce">
                <Sprout size={64} className="text-agro-green" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                Welcome to <span className="text-agro-green">AgroBot</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl">
                Smart farming decisions powered by AI & trusted agricultural data.
                Get instant answers about crops, soil health, and pest control.
            </p>

            <div className="flex flex-col md:flex-row gap-4 w-full max-w-sm">
                <Link
                    to="/login"
                    className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-600 transition-colors shadow-lg"
                >
                    Login
                </Link>
                <Link
                    to="/register"
                    className="flex-1 bg-green-600 text-white border-2 border-green-600 py-3 px-6 rounded-lg font-semibold hover:bg-blue-600 hover:border-blue-600 transition-colors shadow-lg"
                >
                    Register
                </Link>
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl text-left">
                <div className="p-6 bg-green-50 rounded-xl">
                    <h3 className="font-bold text-lg mb-2">Crop Advice</h3>
                    <p className="text-gray-600">Get detailed cultivation practices for various crops suitable for your region.</p>
                </div>
                <div className="p-6 bg-green-50 rounded-xl">
                    <h3 className="font-bold text-lg mb-2">Soil Health</h3>
                    <p className="text-gray-600">Understand your soil reports and get fertilizer recommendations.</p>
                </div>
                <div className="p-6 bg-green-50 rounded-xl">
                    <h3 className="font-bold text-lg mb-2">Pest Control</h3>
                    <p className="text-gray-600">Identify pests and diseases and find organic or chemical solutions.</p>
                </div>
            </div>
        </div>
    );
}

export default Home;
