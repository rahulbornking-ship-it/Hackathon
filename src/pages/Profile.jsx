import React, { useState, useRef, useEffect, useMemo } from 'react';
import { supabase } from '../supabaseClient.js';
import { User, Camera, Trash2, Loader2, Plus, X, Save, Edit, Ban, Briefcase, Target, BookOpen, Clock, Star, Brain, Linkedin, Phone, Mail, MapPin, Sparkles } from 'lucide-react';

const initialProfileState = {
    profile_picture_url: "",
    full_name: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    career_goals: "",
    current_role: "",
    experience_level: "entry",
    industry: "",
    skills: [],
    certifications: [],
    education_degree: "",
    education_field: "",
    education_university: "",
    education_graduation_year: null,
    preferred_learning_style: "visual",
    availability_hours_per_week: null,
};

const Badge = ({ label, color, onRemove, isEditing = false }) => {
    const colorClasses = {
        emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        blue: 'bg-blue-50 text-blue-700 border border-blue-200',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${colorClasses[color]}`}>
            {label}
            {isEditing && (
                <button onClick={onRemove} className="ml-2" aria-label={`Remove ${label}`}><X className="w-3 h-3" /></button>
            )}
        </span>
    );
};

// --- VIEW MODE COMPONENT ---
const ProfileView = ({ formData, onEdit, completeness }) => {
    const InfoCard = ({ title, icon: Icon, children }) => (
        <div className="bg-white rounded-xl border p-6">
            <h3 className="font-bold text-lg mb-4 border-b pb-2 flex items-center gap-2 text-slate-700"><Icon className="w-5 h-5 text-emerald-600" /> {title}</h3>
            <div className="space-y-3 text-sm">{children}</div>
        </div>
    );
    const InfoItem = ({ label, value }) => (
        value ? <p className="text-slate-700"><span className="font-semibold text-slate-900">{label}:</span> {value}</p> : null
    );

    return (
        <div className="space-y-8">
             <div className="bg-white p-6 rounded-xl border flex flex-col md:flex-row items-center gap-6">
                <div className="relative w-24 h-24">
                    <svg className="w-full h-full" viewBox="0 0 36 36">
                        <path className="text-slate-200" strokeWidth="3" fill="none" stroke="currentColor" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className="text-emerald-500" strokeWidth="3" fill="none" stroke="currentColor" strokeDasharray={`${completeness.percentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-emerald-600">{completeness.percentage}%</span>
                    </div>
                </div>
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-slate-800">Profile Completeness</h2>
                    <p className="text-slate-500 text-sm mt-1">A complete profile helps our AI give you the best recommendations.</p>
                </div>
                <button onClick={onEdit} className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shrink-0">
                    <Edit className="w-4 h-4" /> {completeness.percentage < 100 ? 'Complete Your Profile' : 'Edit Profile'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    <div className="bg-white rounded-xl border p-6 flex flex-col items-center gap-4 text-center">
                        <div className="w-32 h-32 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                            {formData.profile_picture_url ? <img src={formData.profile_picture_url} alt="Profile" className="w-full h-full object-cover" /> : <User className="w-16 h-16 text-slate-400" />}
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">{formData.full_name}</h2>
                        <p className="text-slate-500">{formData.current_role}</p>
                    </div>
                     <InfoCard title="Contact Information" icon={Mail}>
                        <InfoItem label="Email" value={formData.email} />
                        <InfoItem label="Phone" value={formData.phone} />
                        <InfoItem label="Location" value={formData.location} />
                        <InfoItem label="LinkedIn" value={formData.linkedin} />
                    </InfoCard>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    <InfoCard title="Career & Learning Goals" icon={Target}>
                        <InfoItem label="Career Goal" value={formData.career_goals} />
                        <InfoItem label="Target Industry" value={formData.industry} />
                        <InfoItem label="Experience Level" value={formData.experience_level} />
                        <InfoItem label="Weekly Learning Hours" value={formData.availability_hours_per_week} />
                        <InfoItem label="Preferred Learning Style" value={formData.preferred_learning_style} />
                    </InfoCard>
                    <InfoCard title="Education" icon={BookOpen}>
                        <InfoItem label="Degree" value={`${formData.education_degree || ''} in ${formData.education_field || ''}`} />
                        <InfoItem label="University" value={`${formData.education_university || ''} (${formData.education_graduation_year || ''})`} />
                    </InfoCard>
                    <InfoCard title="Skills & Certifications" icon={Star}>
                         <div>
                            <h4 className="font-semibold text-slate-800 mb-2">Skills</h4>
                            <div className="flex flex-wrap gap-2">{formData.skills?.length > 0 ? formData.skills.map(skill => <Badge key={skill} label={skill} color="emerald" />) : <p className="text-slate-500 text-xs">No skills added yet.</p>}</div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-2">Certifications</h4>
                            <div className="flex flex-wrap gap-2">{formData.certifications?.length > 0 ? formData.certifications.map(cert => <Badge key={cert} label={cert} color="blue" />) : <p className="text-slate-500 text-xs">No certifications added yet.</p>}</div>
                        </div>
                    </InfoCard>
                </div>
            </div>
        </div>
    );
};

// --- EDIT MODE COMPONENT ---
const ProfileEditForm = ({ formData, setFormData, handleSave, saving, uploading, handlePictureUpload, onCancel, newSkill, setNewSkill, newCert, setNewCert, handleAISuggestion, isSuggesting }) => {
    const fileInputRef = useRef(null);

    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        const finalValue = type === 'number' ? (parseInt(value, 10) || null) : value;
        setFormData(prev => ({ ...prev, [id]: finalValue }));
    };

    const addTag = (type, value, setValue) => {
        const list = formData[type] || [];
        if (value.trim() && !list.includes(value.trim())) {
            setFormData(prev => ({ ...prev, [type]: [...list, value.trim()] }));
            setValue("");
        }
    };
    
    const removeTag = (type, tagToRemove) => {
        setFormData(prev => ({ ...prev, [type]: prev[type].filter(tag => tag !== tagToRemove) }));
    };

    return (
        <div className="space-y-8">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl border">
                        <div className="p-4 border-b"><h3 className="font-bold">Profile Picture</h3></div>
                        <div className="p-6 flex flex-col items-center gap-4">
                            <div className="w-32 h-32 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                                {formData.profile_picture_url ? <img src={formData.profile_picture_url} alt="Profile" className="w-full h-full object-cover" /> : <User className="w-16 h-16 text-slate-400" />}
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handlePictureUpload} accept="image/*" className="hidden" />
                            <div className="flex gap-2 w-full">
                                <button onClick={() => fileInputRef.current.click()} disabled={uploading} className="flex-1 inline-flex items-center justify-center rounded-lg font-semibold text-sm px-4 py-2 border hover:bg-slate-100">
                                    {uploading ? <Loader2 className="w-4 h-4 animate-spin"/> : <><Camera className="w-4 h-4 mr-2"/> Change</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl border">
                        <div className="p-4 border-b"><h3 className="font-bold">Personal & Contact Info</h3></div>
                        <div className="p-6 space-y-4">
                            <div><label htmlFor="full_name" className="text-sm font-medium block mb-1">Full Name</label><input id="full_name" value={formData.full_name || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                            <div><label htmlFor="email" className="text-sm font-medium block mb-1">Email</label><input id="email" type="email" value={formData.email || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                            <div><label htmlFor="phone" className="text-sm font-medium block mb-1">Phone</label><input id="phone" type="tel" value={formData.phone || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                            <div><label htmlFor="location" className="text-sm font-medium block mb-1">Location</label><input id="location" value={formData.location || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                            <div><label htmlFor="linkedin" className="text-sm font-medium block mb-1">LinkedIn Profile URL</label><input id="linkedin" value={formData.linkedin || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="bg-white rounded-xl border p-6 space-y-6">
                <h3 className="font-bold text-lg">Career & Learning Goals</h3>
                <div><label htmlFor="current_role" className="text-sm font-medium block mb-1">Current Role</label><input id="current_role" value={formData.current_role || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                <div><label htmlFor="industry" className="text-sm font-medium block mb-1">Target Industry</label><input id="industry" value={formData.industry || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                <div><label htmlFor="experience_level" className="text-sm font-medium block mb-1">Experience Level</label>
                    <select id="experience_level" value={formData.experience_level || 'entry'} onChange={handleInputChange} className="w-full p-2 border rounded-md bg-white">
                        <option value="entry">Entry</option><option value="junior">Junior</option><option value="mid">Mid-Level</option><option value="senior">Senior</option><option value="executive">Executive</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="career_goals" className="text-sm font-medium block mb-1">Career Goals</label>
                    <div className="relative">
                        <textarea id="career_goals" value={formData.career_goals || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md pr-28" rows="4"></textarea>
                        <button onClick={handleAISuggestion} disabled={isSuggesting} className="absolute top-2 right-2 inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full hover:bg-purple-200">
                            {isSuggesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} AI Suggest
                        </button>
                    </div>
                </div>
                <div><label htmlFor="availability_hours_per_week" className="text-sm font-medium block mb-1">Weekly Hours for Learning</label><input id="availability_hours_per_week" type="number" value={formData.availability_hours_per_week || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                <div><label htmlFor="preferred_learning_style" className="text-sm font-medium block mb-1">Preferred Learning Style</label>
                    <select id="preferred_learning_style" value={formData.preferred_learning_style || 'visual'} onChange={handleInputChange} className="w-full p-2 border rounded-md bg-white">
                        <option value="visual">Visual</option><option value="auditory">Auditory</option><option value="reading">Reading</option><option value="kinesthetic">Kinesthetic</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-xl border">
                    <div className="p-4 border-b"><h3 className="font-bold">Education</h3></div>
                    <div className="p-6 space-y-4">
                        <div><label htmlFor="education_degree" className="text-sm font-medium block mb-1">Degree</label><input id="education_degree" value={formData.education_degree || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                        <div><label htmlFor="education_field" className="text-sm font-medium block mb-1">Field of Study</label><input id="education_field" value={formData.education_field || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                        <div><label htmlFor="education_university" className="text-sm font-medium block mb-1">University</label><input id="education_university" value={formData.education_university || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                        <div><label htmlFor="education_graduation_year" className="text-sm font-medium block mb-1">Graduation Year</label><input id="education_graduation_year" type="number" value={formData.education_graduation_year || ''} onChange={handleInputChange} className="w-full p-2 border rounded-md" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border">
                    <div className="p-4 border-b"><h3 className="font-bold">Skills & Certifications</h3></div>
                    <div className="p-6 space-y-6">
                        <div>
                            <label className="text-sm font-medium block mb-2">Skills</label>
                            <div className="flex gap-2"><input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addTag('skills', newSkill, setNewSkill)} placeholder="Add a skill..." className="w-full p-2 border rounded-md" /><button onClick={() => addTag('skills', newSkill, setNewSkill)} className="p-2 bg-slate-800 text-white rounded-md"><Plus className="w-4 h-4" /></button></div>
                            <div className="flex flex-wrap gap-2 mt-2 min-h-[2.5rem]">{formData.skills && formData.skills.map(skill => <Badge key={skill} label={skill} color="emerald" onRemove={() => removeTag('skills', skill)} isEditing={true} />)}</div>
                        </div>
                         <div>
                            <label className="text-sm font-medium block mb-2">Certifications</label>
                            <div className="flex gap-2"><input value={newCert} onChange={(e) => setNewCert(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addTag('certifications', newCert, setNewCert)} placeholder="Add a certification..." className="w-full p-2 border rounded-md" /><button onClick={() => addTag('certifications', newCert, setNewCert)} className="p-2 bg-slate-800 text-white rounded-md"><Plus className="w-4 h-4" /></button></div>
                            <div className="flex flex-wrap gap-2 mt-2 min-h-[2.5rem]">{formData.certifications && formData.certifications.map(cert => <Badge key={cert} label={cert} color="blue" onRemove={() => removeTag('certifications', cert)} isEditing={true} />)}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-6 gap-4">
                <button onClick={onCancel} className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold inline-flex items-center justify-center rounded-lg text-base px-6 py-3">
                    <Ban className="w-5 h-5 mr-2" />Cancel
                </button>
                <button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center rounded-lg text-base px-6 py-3 disabled:bg-slate-400">
                    {saving ? <><Loader2 className="w-5 h-5 mr-2 animate-spin"/>Saving...</> : <><Save className="w-5 h-5 mr-2" />Save Profile</>}
                </button>
            </div>
        </div>
    );
};


// --- MAIN PROFILE COMPONENT ---
export default function Profile() {
    const [formData, setFormData] = useState(initialProfileState);
    const [originalData, setOriginalData] = useState(initialProfileState);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [newSkill, setNewSkill] = useState("");
    const [newCert, setNewCert] = useState("");
    const [isSuggesting, setIsSuggesting] = useState(false);

    const completeness = useMemo(() => {
        const fields = [ 'full_name', 'email', 'phone', 'location', 'linkedin', 'career_goals', 'current_role', 'experience_level', 'industry', 'education_degree', 'education_field', 'education_university', 'education_graduation_year' ];
        let filledFields = fields.filter(field => !!formData[field]).length;
        if (formData.skills?.length > 0) filledFields++;
        if (formData.certifications?.length > 0) filledFields++;
        const totalFields = fields.length + 2;
        const percentage = Math.round((filledFields / totalFields) * 100);
        return { percentage };
    }, [formData]);

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
                if (error && error.code !== 'PGRST116') {
                    console.error("Error fetching profile:", error);
                } else if (data) {
                    const profileData = { ...initialProfileState, ...data, skills: data.skills || [], certifications: data.certifications || [] };
                    setFormData(profileData);
                    setOriginalData(profileData);
                    setIsEditing(false); 
                } else {
                     const newUserData = { ...initialProfileState, full_name: user.user_metadata?.full_name || '', email: user.email, profile_picture_url: user.user_metadata?.avatar_url || '' };
                    setFormData(newUserData);
                    setOriginalData(newUserData);
                    setIsEditing(true); 
                }
            }
            setLoading(false);
        };
        fetchProfile();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return alert("You must be logged in.");

        const { error } = await supabase.from('profiles').upsert({ ...formData, id: user.id, updated_at: new Date() });
        if (error) {
            alert("Failed to save profile.");
        } else {
            alert("Profile saved successfully!");
            setOriginalData(formData);
            setIsEditing(false);
        }
        setSaving(false);
    };

    const handleCancel = () => {
        setFormData(originalData);
        setIsEditing(false);
    };

    const handlePictureUpload = async (e) => {
        const file = e.target.files[0];
        const { data: { user } } = await supabase.auth.getUser();
        if (!file || !user) return;
        setUploading(true);
        const filePath = `${user.id}/${Date.now()}`;
        try {
            await supabase.storage.from('profile-pictures').upload(filePath, file);
            const { data } = supabase.storage.from('profile-pictures').getPublicUrl(filePath);
            const publicUrl = data.publicUrl;
            
            await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
            await supabase.from('profiles').upsert({ id: user.id, profile_picture_url: publicUrl, avatar_url: publicUrl });
            
            // Force a reload to update the Layout component's user state
            window.location.reload();

        } catch (error) {
            console.error("Error uploading file:", error);
            alert("Failed to upload image. Check storage policies.");
        } finally {
            setUploading(false);
        }
    };
    
    const handleAISuggestion = async () => {
        setIsSuggesting(true);
        const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
        const prompt = `Based on a user with the role "${formData.current_role || 'student'}" and skills like "${formData.skills?.join(', ')}", write one or two concise, impactful career goal statements. The tone should be ambitious but professional.`;
        try {
            const response = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            if (!response.ok) throw new Error("API request failed");
            const data = await response.json();
            const suggestion = data.candidates[0].content.parts[0].text;
            setFormData(prev => ({...prev, career_goals: suggestion.trim()}));
        } catch (error) {
            console.error("AI Suggestion error:", error);
            alert("Failed to get AI suggestion. Please ensure your API key is set up correctly.");
        } finally {
            setIsSuggesting(false);
        }
    };

    if (loading) {
        return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Your Career Profile</h1>
                    <p className="text-slate-600">This data powers your personalized AI experience.</p>
                </div>
            </div>
            
            {isEditing ? (
                <ProfileEditForm 
                    formData={formData} 
                    setFormData={setFormData} 
                    handleSave={handleSave}
                    saving={saving}
                    uploading={uploading}
                    handlePictureUpload={handlePictureUpload}
                    onCancel={handleCancel}
                    newSkill={newSkill}
                    setNewSkill={setNewSkill}
                    newCert={newCert}
                    setNewCert={setNewCert}
                    handleAISuggestion={handleAISuggestion}
                    isSuggesting={isSuggesting}
                />
            ) : (
                <ProfileView 
                    formData={formData} 
                    onEdit={() => setIsEditing(true)} 
                    completeness={completeness}
                />
            )}
        </div>
    );
}