import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient.js';
import { fetchWithRetry } from '../utils/api.js';
import { Map, Plus, Sparkles, Loader2, CheckCircle, Target, BookOpen, TrendingUp, ArrowRight } from 'lucide-react';

export default function CareerRoadmapPage() {
    const [profile, setProfile] = useState(null);
    const [roadmaps, setRoadmaps] = useState([]);
    const [selectedRoadmap, setSelectedRoadmap] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [newRoadmapGoal, setNewRoadmapGoal] = useState("");
    const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

    useEffect(() => {
        const loadData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: userProfile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
                setProfile(userProfile);

                const { data: userRoadmaps } = await supabase.from('career_roadmaps').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
                setRoadmaps(userRoadmaps || []);
                if (userRoadmaps?.length > 0) {
                    setSelectedRoadmap(userRoadmaps[0]);
                }
            }
            setIsLoading(false);
        };
        loadData();
    }, []);

    const generateRoadmap = async () => {
        if (!newRoadmapGoal.trim()) return;
        if (!profile) {
            alert("Please complete your profile first for a personalized roadmap!");
            return;
        }
        setIsCreating(true);
        try {
            const context = `Current Profile: Role - ${profile.current_role}, Skills - ${profile.skills?.join(", ")}`;
            const prompt = `Based on this context: "${context}", create a detailed career roadmap for a user who wants to become a "${newRoadmapGoal}". Generate a JSON object with a realistic timeline in months and 5-7 logical milestones. For each milestone, provide a title, description, skills_gained (array of strings), and suggested_resources (array of strings). Return ONLY a valid JSON object with the structure: { "timeline_months": number, "milestones": [ { "title": "string", "description": "string", "skills_gained": ["string"], "suggested_resources": ["string"] } ] }`;

            const response = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } })
            });
            if (!response.ok) throw new Error("API request failed");

            const data = await response.json();
            const jsonString = data.candidates[0].content.parts[0].text;
            const aiResponse = JSON.parse(jsonString);

            const { data: { user } } = await supabase.auth.getUser();
            const newRoadmapData = {
                user_id: user.id,
                title: `${newRoadmapGoal} Roadmap`,
                career_goal: newRoadmapGoal,
                timeline_months: aiResponse.timeline_months,
                milestones: aiResponse.milestones.map(m => ({ ...m, status: "pending" })),
            };
            
            const { data: newRoadmap, error } = await supabase.from('career_roadmaps').insert(newRoadmapData).select().single();
            if (error) throw error;
            
            setRoadmaps(prev => [newRoadmap, ...prev]);
            setSelectedRoadmap(newRoadmap);
            setNewRoadmapGoal("");
        } catch (error) {
            console.error("Error generating roadmap:", error);
            alert("Failed to generate roadmap. Please check your API key and console.");
        } finally {
            setIsCreating(false);
        }
    };

    const updateMilestoneStatus = async (milestoneIndex, newStatus) => {
        if (!selectedRoadmap) return;
        
        const updatedMilestones = selectedRoadmap.milestones.map((m, i) => i === milestoneIndex ? { ...m, status: newStatus } : m);
        const completedCount = updatedMilestones.filter(m => m.status === "completed").length;
        const progress = Math.round((completedCount / updatedMilestones.length) * 100);

        const { data: updatedRoadmap, error } = await supabase.from('career_roadmaps').update({ milestones: updatedMilestones, progress_percentage: progress }).eq('id', selectedRoadmap.id).select().single();

        if (error) {
            console.error("Error updating milestone:", error);
        } else {
            setSelectedRoadmap(updatedRoadmap);
            setRoadmaps(prev => prev.map(r => r.id === updatedRoadmap.id ? updatedRoadmap : r));
        }
    };

    if (isLoading) {
        return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-purple-600"/></div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center"><Map className="w-6 h-6 text-purple-600" /></div>
                <div><h1 className="text-3xl font-bold text-slate-800">AI Career Roadmap</h1><p className="text-slate-600">Your personalized step-by-step career guidance</p></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="space-y-6 lg:sticky lg:top-8">
                    <div className="bg-white p-6 rounded-xl border">
                        <h3 className="font-bold mb-2 text-lg">Create New Roadmap</h3>
                        <input value={newRoadmapGoal} onChange={(e) => setNewRoadmapGoal(e.target.value)} placeholder="e.g., Senior Machine Learning Engineer" className="w-full p-2 border rounded-md" disabled={isCreating}/>
                        <button onClick={generateRoadmap} disabled={isCreating || !newRoadmapGoal.trim()} className="mt-2 w-full px-4 py-2 bg-purple-600 text-white rounded-md font-bold hover:bg-purple-700 flex items-center justify-center disabled:bg-slate-400">
                            {isCreating ? <Loader2 className="w-5 h-5 animate-spin"/> : <><Sparkles className="w-5 h-5 mr-2"/>Generate AI Roadmap</>}
                        </button>
                    </div>
                    <div className="bg-white p-4 rounded-xl border">
                         <h3 className="font-bold text-lg mb-2">My Roadmaps</h3>
                         <div className="space-y-2 max-h-96 overflow-y-auto">
                            {roadmaps.length > 0 ? roadmaps.map(r => (
                                <button key={r.id} onClick={() => setSelectedRoadmap(r)} className={`w-full text-left p-3 rounded-lg border transition-all ${selectedRoadmap?.id === r.id ? "border-purple-500 bg-purple-50" : "hover:bg-slate-50"}`}>
                                    <p className="font-semibold">{r.career_goal}</p>
                                    <div className="flex items-center gap-2 mt-1"><div className="w-full bg-slate-200 rounded-full h-1.5"><div className="bg-purple-500 h-1.5 rounded-full" style={{width: `${r.progress_percentage}%`}}></div></div><span className="text-xs font-medium">{r.progress_percentage}%</span></div>
                                </button>
                            )) : <p className="text-sm text-center text-slate-500 py-4">No roadmaps yet. Create one to get started!</p>}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {selectedRoadmap ? (
                        <div className="space-y-4">
                            {selectedRoadmap.milestones?.map((milestone, index) => (
                                <details key={index} className="group bg-white p-4 rounded-xl border" open={index === 0}>
                                    <summary className="font-bold text-slate-800 cursor-pointer list-none flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${milestone.status === 'completed' ? "bg-green-100 border-green-500 text-green-600" : "bg-slate-100 border-slate-300 text-slate-500"}`}>
                                                {milestone.status === 'completed' ? <CheckCircle size={20}/> : <Target size={20}/>}
                                            </div>
                                            <span>{milestone.title}</span>
                                        </div>
                                        <ArrowRight className="w-4 h-4 transition-transform group-open:rotate-90" />
                                    </summary>
                                    <div className="pt-4 mt-4 border-t pl-14">
                                        <p className="text-slate-600 text-sm mb-4">{milestone.description}</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <h5 className="font-semibold text-sm mb-2 flex items-center gap-2"><TrendingUp size={16} className="text-blue-500"/> Skills to Gain</h5>
                                                <div className="flex flex-wrap gap-1">{milestone.skills_gained.map(s => <span key={s} className="bg-blue-50 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">{s}</span>)}</div>
                                            </div>
                                            <div>
                                                <h5 className="font-semibold text-sm mb-2 flex items-center gap-2"><BookOpen size={16} className="text-orange-500"/> Suggested Resources</h5>
                                                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">{milestone.suggested_resources?.map(r => <li key={r}>{r}</li>)}</ul>
                                            </div>
                                        </div>
                                        {milestone.status !== 'completed' && <div className="mt-4"><button onClick={() => updateMilestoneStatus(index, 'completed')} className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full hover:bg-green-200 font-semibold">Mark as Completed</button></div>}
                                    </div>
                                </details>
                            ))}
                        </div>
                    ) : (
                        <div className="h-96 flex items-center justify-center bg-white rounded-xl border border-dashed"><div className="text-center space-y-4"><Map className="w-16 h-16 mx-auto text-slate-300" /><div><h3 className="text-lg font-medium">No Roadmap Selected</h3><p className="text-slate-600">Create or select a roadmap to view your career path.</p></div></div></div>
                    )}
                </div>
            </div>
        </div>
    );
}