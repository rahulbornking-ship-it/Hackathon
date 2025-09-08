import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../supabaseClient.js';
import { fetchWithRetry } from '../utils/api.js'; // Correctly import the robust fetch function
import { 
  MessageSquare, Send, Bot, User as UserIcon, Sparkles, Loader2, Plus, Menu, X, MoreVertical, Trash2
} from "lucide-react";

const quickPrompts = [
    "How can I improve my resume for a tech role?",
    "What are the key skills for a Project Manager?",
    "Suggest some learning resources for Python.",
];

export default function AIAssistant() {
    const [messages, setMessages] = useState([{ id: Date.now(), type: "bot", content: "Hello! Start a new conversation or select a previous one from the sidebar." }]);
    const [chatHistory, setChatHistory] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [inputMessage, setInputMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const messagesEndRef = useRef(null);
    const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

    useEffect(() => {
        const loadHistory = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('chat_sessions').select('*').eq('user_id', user.id).order('updated_at', { ascending: false });
                setChatHistory(data || []);
            }
        };
        loadHistory();
    }, []);

    useEffect(() => {
        // Debounced save effect
        const saveConversation = async () => {
            if (messages.length < 2) return; // Don't save initial placeholder message
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const title = messages[1]?.content.substring(0, 40) + '...';
            const sessionData = {
                id: currentSessionId, // This is null for a new chat, so upsert will INSERT
                user_id: user.id,
                title,
                messages: messages,
                updated_at: new Date()
            };
            if (!currentSessionId) {
                delete sessionData.id;
            }

            const { data: savedSession, error } = await supabase.from('chat_sessions').upsert(sessionData).select().single();

            if (error) {
                console.error("Error saving session:", error);
            } else if (savedSession) {
                if (!currentSessionId) setCurrentSessionId(savedSession.id);
                setChatHistory(prev => {
                    const existing = prev.find(s => s.id === savedSession.id);
                    if (existing) {
                        return prev.map(s => s.id === savedSession.id ? savedSession : s).sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
                    }
                    return [savedSession, ...prev].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
                });
            }
        };
        const debounceSave = setTimeout(saveConversation, 1500);
        return () => clearTimeout(debounceSave);
    }, [messages, currentSessionId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const startNewChat = () => {
        setMessages([{ id: Date.now(), type: "bot", content: "Hello! How can I assist you today?" }]);
        setCurrentSessionId(null);
        setIsSidebarOpen(false);
    };

    const loadChatSession = (session) => {
        setMessages(session.messages);
        setCurrentSessionId(session.id);
        setIsSidebarOpen(false);
    };

    const handleDeleteSession = async (sessionId, e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this chat?")) {
            const { error } = await supabase.from('chat_sessions').delete().eq('id', sessionId);
            if (error) {
                alert("Failed to delete chat.");
            } else {
                setChatHistory(prev => prev.filter(s => s.id !== sessionId));
                if (currentSessionId === sessionId) {
                    startNewChat();
                }
            }
        }
    };

    const sendMessage = async (messageText = null) => {
        const message = messageText || inputMessage.trim();
        if (!message || isLoading) return;
        const userMessage = { id: Date.now(), type: "user", content: message };
        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);
        setInputMessage("");
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data: profile } = user ? await supabase.from('profiles').select('*').eq('id', user.id).single() : { data: null };
            const context = profile ? `Context: Role - ${profile.current_role}, Goals - ${profile.career_goals}.` : "";
            const conversationHistory = updatedMessages.map(m => ({ role: m.type === 'bot' ? 'model' : 'user', parts: [{ text: m.content }] }));
            const fullPrompt = `You are NexaGen AI, a helpful career advisor. ${context} Based on the conversation history, answer the user's latest question: "${message}"`;
            const response = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: conversationHistory })
            });
            if (!response.ok) throw new Error(`API call failed`);
            const responseData = await response.json();
            const botResponseText = responseData.candidates[0].content.parts[0].text;
            const botMessage = { id: Date.now() + 1, type: "bot", content: botResponseText };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Error in sendMessage:", error);
            const errorMessage = { id: Date.now() + 1, type: "bot", content: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const ChatHistorySidebar = () => (
        <>
            <div className="p-4 border-b">
                <button onClick={startNewChat} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700">
                    <Plus size={16} /> New Chat
                </button>
            </div>
            <div className="flex-1 p-2 space-y-1 overflow-y-auto">
                <h3 className="text-xs font-semibold text-slate-500 uppercase px-3 pt-2">Recent Chats</h3>
                {chatHistory.map(session => (
                    <div key={session.id} className="relative group">
                        <button onClick={() => loadChatSession(session)} className={`w-full text-left p-3 rounded-lg text-sm font-medium transition-colors ${currentSessionId === session.id ? 'bg-emerald-100 text-emerald-800' : 'hover:bg-slate-100 text-slate-700'}`}>
                            {session.title || "New Conversation"}
                        </button>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={(e) => handleDeleteSession(session.id, e)} className="p-2 text-slate-500 hover:bg-red-100 hover:text-red-700 rounded-md"><Trash2 size={14}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );

    return (
        <div className="h-full flex">
            <div className={`fixed inset-y-0 left-0 z-40 w-3/4 sm:w-64 bg-slate-50 border-r transform transition-transform lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <ChatHistorySidebar />
            </div>
            {isSidebarOpen && <div className="fixed inset-0 bg-black bg-opacity-25 z-30 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

            <div className="flex-1 flex flex-col bg-white">
                <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center gap-4">
                    <button className="lg:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}><Menu/></button>
                    <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center flex-shrink-0"><Sparkles className="w-6 h-6 text-white" /></div>
                    <div><h1 className="text-2xl font-bold text-slate-800">AI Career Assistant</h1><p className="text-slate-600">Your personalized career guidance expert</p></div>
                </div>

                <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
                    <div className="space-y-6">
                        {messages.map((message) => (
                            <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {message.type === 'bot' && <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1"><Bot className="w-4 h-4 text-slate-600" /></div>}
                                <div className={`max-w-[80%] rounded-lg p-3 ${message.type === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-100 border'}`}><p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p></div>
                                {message.type === 'user' && <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1"><UserIcon className="w-4 h-4 text-slate-600" /></div>}
                            </div>
                        ))}
                        {isLoading && <div className="flex gap-3 justify-start"><div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1"><Bot className="w-4 h-4 text-slate-600" /></div><div className="max-w-[80%] rounded-lg p-3 bg-slate-100 border"><div className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin text-emerald-600" /><p className="text-slate-600 font-medium text-sm">AI is thinking...</p></div></div></div>}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                <div className="p-4 sm:p-6 border-t border-slate-200 bg-white">
                     <div className="flex flex-wrap gap-2 mb-4">
                        {quickPrompts.map((prompt) => (
                            <button key={prompt} onClick={() => setInputMessage(prompt)} disabled={isLoading} className="text-xs font-semibold border rounded-full px-3 py-1 bg-slate-50 hover:bg-slate-100 transition-colors">
                               {prompt}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-3">
                        <input value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && sendMessage()} placeholder="Ask me anything..." className="flex-1 font-medium p-2 border rounded-md w-full" disabled={isLoading} />
                        <button onClick={() => sendMessage()} disabled={!inputMessage.trim() || isLoading} className="bg-emerald-600 hover:bg-emerald-700 font-bold px-4 py-2 rounded-md text-white disabled:bg-slate-300">
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}