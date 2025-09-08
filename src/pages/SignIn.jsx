import React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient'; // Import the Supabase client
import { Brain, Zap, Shield } from 'lucide-react';

const GoogleIcon = () => (
    <svg className="mx-auto h-8 w-auto" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25C22.56 11.47 22.5 10.7 22.36 9.95H12V14.26H18.14C17.89 15.63 17.15 16.81 16.05 17.59V20.25H20C21.73 18.52 22.56 15.82 22.56 12.25Z" fill="#4285F4"/><path d="M12 23C15.24 23 17.95 21.92 20 20.25L16.05 17.59C14.95 18.37 13.58 18.81 12 18.81C9.13 18.81 6.69 16.99 5.84 14.53H1.72V17.31C3.55 20.67 7.45 23 12 23Z" fill="#34A853"/><path d="M5.84 14.53C5.62 13.86 5.5 13.14 5.5 12.39C5.5 11.64 5.62 10.92 5.84 10.25V7.47H1.72C0.94 9.02 0.5 10.65 0.5 12.39C0.5 14.13 0.94 15.76 1.72 17.31L5.84 14.53Z" fill="#FBBC05"/><path d="M12 5.98C13.72 5.98 15.19 6.57 16.35 7.65L20.08 3.92C17.95 1.96 15.24 1 12 1C7.45 1 3.55 3.33 1.72 7.47L5.84 10.25C6.69 7.79 9.13 5.98 12 5.98Z" fill="#EA4335"/></svg>
);

export default function SignIn() {
    const navigate = useNavigate();

    const handleGoogleSignIn = async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
            });
            if (error) throw error;
            // Supabase will handle the redirect automatically
        } catch (error) {
            console.error("Error signing in with Google:", error);
            alert(error.error_description || error.message);
        }
    };
    
    // Check if user is already signed in
    React.useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                navigate('/dashboard');
            }
        };
        checkUser();
    }, [navigate]);


    return (
        <div className="flex items-center justify-center min-h-screen bg-[#f9f9f9]">
            <div className="w-full max-w-md p-8 sm:p-12 bg-white border border-[#dadce0] rounded-lg">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto flex items-center justify-center">
                        <img src="/logo.jpg" alt="NexaGen AI Logo" className="w-full h-full object-contain" />
                    </div>
                    <h1 className="text-2xl mt-4 text-gray-800">Sign in</h1>
                    <p className="text-md mt-2 text-gray-800">to continue to NexaGen AI</p>
                </div>
                <button onClick={handleGoogleSignIn} className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-800 bg-white hover:bg-gray-50">
                    <GoogleIcon />
                    Sign in with Google
                </button>
            </div>
        </div>
    );
}