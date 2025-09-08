// ResumeBuilder.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient.js";
import { Loader2, Save, Plus, Trash2, ArrowRight, ArrowLeft } from "lucide-react";
import ResumeDisplay from "../components/resume_templates/ResumeDisplay.jsx";

const initialResumeState = {
  template: "modern",
  personal_info: { full_name: "", title: "", email: "", phone: "", location: "" },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
};

const sections = ["Personal", "Summary", "Experience", "Education", "Skills", "Projects", "Finalize"];

export default function ResumeBuilder() {
  const [resumeData, setResumeData] = useState(initialResumeState);
  const [activeSection, setActiveSection] = useState("Personal");
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setResumeData((prev) => ({
          ...prev,
          personal_info: { 
            ...prev.personal_info,
            full_name: user.user_metadata?.full_name || "",
            email: user.email || "",
          },
        }));
      }
    };
    fetchUser();
  }, []);

  const handleNestedChange = (e) =>
    setResumeData((p) => ({
      ...p,
      personal_info: { ...p.personal_info, [e.target.id]: e.target.value },
    }));

  const handleItemChange = (index, section, e) => {
    const list = [...resumeData[section]];
    list[index][e.target.id] = e.target.value;
    setResumeData((p) => ({ ...p, [section]: list }));
  };

  const addItem = (section) => {
    let newItem;
    if (section === "experience") newItem = { id: Date.now(), title: "", company: "", location: "", start_date: "", end_date: "", description: "" };
    else if (section === "education") newItem = { id: Date.now(), degree: "", field: "", university: "", graduation_date: "" };
    else if (section === "projects") newItem = { id: Date.now(), title: "", description: "" };
     
    setResumeData((p) => ({ ...p, [section]: [...(p[section] || []), newItem] }));
  };

  const removeItem = (section, index) =>
    setResumeData((p) => ({ ...p, [section]: p[section].filter((_, i) => i !== index) }));

  const handleSaveAndPreview = async () => {
    setIsSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("You must be logged in.");
      return setIsSaving(false);
    }
    const { data, error } = await supabase
      .from("resumes")
      .insert({ ...resumeData, user_id: user.id, title: `${resumeData.personal_info.full_name}'s Resume` })
      .select()
      .single();
    if (error) alert("Failed to save resume.");
    else {
      localStorage.setItem("resumeForPreview", JSON.stringify(data));
      navigate("/resume-preview");
    }
    setIsSaving(false);
  };

  const navigateSection = (direction) => {
    const currentIndex = sections.indexOf(activeSection);
    const newIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < sections.length) setActiveSection(sections[newIndex]);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "Personal":
        return (
          <div>
            <h3 className="font-bold text-lg mb-4">Personal Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <input id="full_name" placeholder="Full Name" value={resumeData.personal_info.full_name} onChange={handleNestedChange} className="w-full p-2 border rounded-md" />
              <input id="title" placeholder="Professional Title" value={resumeData.personal_info.title} onChange={handleNestedChange} className="w-full p-2 border rounded-md" />
              <input id="email" placeholder="Email" value={resumeData.personal_info.email} onChange={handleNestedChange} className="w-full p-2 border rounded-md" />
              <input id="phone" placeholder="Phone" value={resumeData.personal_info.phone} onChange={handleNestedChange} className="w-full p-2 border rounded-md" />
              <input id="location" placeholder="Location" value={resumeData.personal_info.location} onChange={handleNestedChange} className="w-full p-2 border rounded-md" />
            </div>
          </div>
        );
      case "Summary":
        return (
          <div>
            <h3 className="font-bold text-lg mb-4">Summary</h3>
            <textarea
              placeholder="Write a short summary about yourself..."
              value={resumeData.summary}
              onChange={(e) => setResumeData((p) => ({ ...p, summary: e.target.value }))}
              className="w-full p-2 border rounded-md h-32"
            />
          </div>
        );
      case "Experience":
        return (
          <div>
            <h3 className="font-bold text-lg mb-4">Work Experience</h3>
            <div className="space-y-4">
              {resumeData.experience.map((exp, i) => (
                <div key={exp.id} className="p-3 border rounded space-y-2 relative">
                  <button onClick={() => removeItem("experience", i)} className="absolute top-2 right-2 text-red-400">
                    <Trash2 size={16} />
                  </button>
                  <input id="title" placeholder="Job Title" value={exp.title} onChange={(e) => handleItemChange(i, "experience", e)} className="w-full p-2 border rounded-md" />
                  <input id="company" placeholder="Company" value={exp.company} onChange={(e) => handleItemChange(i, "experience", e)} className="w-full p-2 border rounded-md" />
                  <div className="grid grid-cols-2 gap-2">
                    <input id="start_date" placeholder="Start Date" value={exp.start_date} onChange={(e) => handleItemChange(i, "experience", e)} className="w-full p-2 border rounded-md" />
                    <input id="end_date" placeholder="End Date" value={exp.end_date} onChange={(e) => handleItemChange(i, "experience", e)} className="w-full p-2 border rounded-md" />
                  </div>
                  <textarea id="description" placeholder="Describe your role..." value={exp.description} onChange={(e) => handleItemChange(i, "experience", e)} className="w-full p-2 border rounded-md h-20"></textarea>
                </div>
              ))}
              <button onClick={() => addItem("experience")} className="text-sm font-semibold text-emerald-600">
                <Plus size={16} className="inline" /> Add Experience
              </button>
            </div>
          </div>
        );
      case "Education":
        return (
          <div>
            <h3 className="font-bold text-lg mb-4">Education</h3>
            <div className="space-y-4">
              {resumeData.education.map((edu, i) => (
                <div key={edu.id} className="p-3 border rounded space-y-2 relative">
                  <button onClick={() => removeItem("education", i)} className="absolute top-2 right-2 text-red-400">
                    <Trash2 size={16} />
                  </button>
                  <input id="degree" placeholder="Degree" value={edu.degree} onChange={(e) => handleItemChange(i, "education", e)} className="w-full p-2 border rounded-md" />
                  <input id="field" placeholder="Field of Study" value={edu.field} onChange={(e) => handleItemChange(i, "education", e)} className="w-full p-2 border rounded-md" />
                  <input id="university" placeholder="University" value={edu.university} onChange={(e) => handleItemChange(i, "education", e)} className="w-full p-2 border rounded-md" />
                  <input id="graduation_date" placeholder="Graduation Date" value={edu.graduation_date} onChange={(e) => handleItemChange(i, "education", e)} className="w-full p-2 border rounded-md" />
                </div>
              ))}
              <button onClick={() => addItem("education")} className="text-sm font-semibold text-emerald-600">
                <Plus size={16} className="inline" /> Add Education
              </button>
            </div>
          </div>
        );
      case "Skills":
        return (
          <div>
            <h3 className="font-bold text-lg mb-4">Skills</h3>
            <textarea
              value={resumeData.skills.join(", ")}
              onChange={(e) => setResumeData((p) => ({ ...p, skills: e.target.value.split(",").map((s) => s.trim()) }))}
              placeholder="Enter skills separated by commas..."
              className="w-full p-2 border rounded-md"
            />
          </div>
        );
      case "Projects":
        return (
          <div>
            <h3 className="font-bold text-lg mb-4">Projects</h3>
            {resumeData.projects.map((proj, i) => (
              <div key={proj.id} className="p-3 border rounded space-y-2 relative">
                <button onClick={() => removeItem("projects", i)} className="absolute top-2 right-2 text-red-400">
                  <Trash2 size={16} />
                </button>
                <input id="title" placeholder="Project Title" value={proj.title} onChange={(e) => handleItemChange(i, "projects", e)} className="w-full p-2 border rounded-md" />
                <textarea id="description" placeholder="Project Description" value={proj.description} onChange={(e) => handleItemChange(i, "projects", e)} className="w-full p-2 border rounded-md h-20"></textarea>
              </div>
            ))}
            <button onClick={() => addItem("projects")} className="text-sm font-semibold text-emerald-600">
              <Plus size={16} className="inline" /> Add Project
            </button>
          </div>
        );
      

      case "Finalize":
        return (
          <div className="text-center p-8">
            <h3 className="text-2xl font-bold">Ready to Save?</h3>
            <p className="mt-2 text-slate-600">Click below to save your resume and get a downloadable version.</p>
            <button onClick={handleSaveAndPreview} disabled={isSaving} className="mt-4 px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg inline-flex items-center gap-2">
              {isSaving ? <Loader2 className="animate-spin" /> : <Save />} Save & Preview
            </button>
          </div>
        );
      default:
        return <p>Coming soon...</p>;
    }
  };

  return (
    <div className="min-h-full bg-slate-50">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8 items-start">
        <div className="bg-white p-6 rounded-xl border space-y-6 h-[85vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
            {sections.map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`text-sm font-semibold pb-2 ${
                  activeSection === section ? "border-b-2 border-emerald-600 text-emerald-700" : "text-slate-500"
                }`}
              >
                {section}
              </button>
            ))}
          </div>
          {renderSection()}
          <div className="flex justify-between mt-6 pt-4 border-t">
            <button
              onClick={() => navigateSection("prev")}
              disabled={sections.indexOf(activeSection) === 0}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
            <button
              onClick={() => navigateSection("next")}
              disabled={sections.indexOf(activeSection) === sections.length - 1}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-700 disabled:opacity-50"
            >
              Next Section <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="sticky top-8">
          <div className="aspect-[8.5/11] w-full bg-white shadow-lg border">
            <ResumeDisplay resumeData={resumeData} template={resumeData.template} />
          </div>
        </div>
      </div>
    </div>
  );
}
