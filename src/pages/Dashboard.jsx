import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient.js';
import { fetchWithRetry } from '../utils/api.js';
import { Sparkles, FileText, Search, Map, Brain, Award, Target, X, Loader2, User as UserIcon } from 'lucide-react';
import StatCard from '../components/UI/StatCard.jsx';
import ActionCard from '../components/UI/ActionCard.jsx';

export default function Dashboard() {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({ resumes: 0, roadmaps: 0, assessments: 0, certifications: 0 });
    const [loading, setLoading] = useState(true);
    const [showProfileReminder, setShowProfileReminder] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState("");
    const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            if (user) {
                const [profileRes, resumeRes, roadmapRes, assessmentRes] = await Promise.all([
                    supabase.from('profiles').select('certifications, skills, career_goals, current_role').eq('id', user.id).single(),
                    supabase.from('resumes').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
                    supabase.from('career_roadmaps').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
                    supabase.from('skill_assessments').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('completed', true)
                ]);

                const { data: profile, error: profileError } = profileRes;
                if (!profile && !profileError) {
                    setShowProfileReminder(true);
                }

                setStats({
                    resumes: resumeRes.count || 0,
                    roadmaps: roadmapRes.count || 0,
                    assessments: assessmentRes.count || 0,
                    certifications: profile?.certifications?.length || 0,
                });

                if (profile) {
                    const prompt = `Based on this user's profile (Role: ${profile.current_role}, Goal: ${profile.career_goals}), provide one single, short, and actionable suggestion for their next career step. Be encouraging.`;
                    try {
                        const response = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
                            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
                        });
                        if (response.ok) {
                            const data = await response.json();
                            setAiSuggestion(data.candidates[0].content.parts[0].text.trim());
                        }
                    } catch (e) { console.error("AI suggestion fetch failed:", e); }
                }
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    if (loading) {
        return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;
    }
    
    const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'User';

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="space-y-2"><h1 className="text-3xl lg:text-4xl font-bold text-slate-800">Welcome back, {firstName}!</h1><p className="text-lg text-slate-600">Here's your career progress at a glance.</p></div>
            
            {aiSuggestion && (
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl shadow-lg p-6">
                    <h3 className="font-bold text-lg flex items-center gap-2"><Sparkles className="w-5 h-5"/> Your AI-Powered Next Step</h3>
                    <p className="mt-2 text-purple-100">{aiSuggestion}</p>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 <StatCard icon="FileText" label="Resumes Created" value={stats.resumes} color="emerald" />
                 <StatCard icon="Map" label="Career Roadmaps" value={stats.roadmaps} color="blue" />
                 <StatCard icon="Brain" label="Skills Assessed" value={stats.assessments} color="purple" />
                 <StatCard icon="Award" label="Certifications" value={stats.certifications} color="pink" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-slate-800">Get Started</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <ActionCard title="Build a New Resume" description="Start from scratch with AI help" icon="FileText" color="emerald" link="/resume-builder" />
                        <ActionCard title="Analyze a Resume" description="Get AI-powered feedback" icon="Search" color="blue" link="/resume-analyzer" />
                    </div>
                </div>
                 <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-slate-800">Plan & Grow</h2>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <ActionCard title="Create a Roadmap" description="Generate a step-by-step career plan" icon="Map" color="purple" link="/career-roadmap" />
                        <ActionCard title="Take an Assessment" description="Test your skills with a custom quiz" icon="Brain" color="pink" link="/skill-assessment" />
                    </div>
                </div>
            </div>

            {showProfileReminder && (
                <div className="bg-white rounded-xl border border-yellow-200 bg-yellow-50/70 p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0"><Target className="w-6 h-6 text-yellow-600" /></div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-slate-800 mb-1">Complete Your Profile</h3>
                            <p className="text-slate-600 mb-4">Set up your profile to unlock personalized AI recommendations.</p>
                            <Link to="/profile"><button className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg text-sm px-4 py-2">Complete Profile</button></Link>
                        </div>
                        <button onClick={() => setShowProfileReminder(false)} className="text-slate-500 hover:text-slate-700"><X className="w-5 h-5" /></button>
                    </div>
                </div>
            )}
        </div>
    );
}