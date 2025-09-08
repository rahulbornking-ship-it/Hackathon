import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Printer, ArrowLeft } from 'lucide-react';
import ResumeDisplay from '../components/resume_templates/ResumeDisplay.jsx';

export default function ResumePreview() {
    const [resumeData, setResumeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const storedData = localStorage.getItem('resumeForPreview');
        if (storedData) {
            setResumeData(JSON.parse(storedData));
        }
        setLoading(false);
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
        );
    }

    if (!resumeData) {
        return (
            <div className="text-center p-8">
                Could not find resume data. Please go back and try again.
            </div>
        );
    }

    return (
        <div className="bg-slate-200 p-4 sm:p-8 min-h-screen">
            <style>{`
                @media print {
                  body { background-color: white !important; -webkit-print-color-adjust: exact; }
                  .no-print { display: none !important; }
                  .print-container { padding: 0 !important; margin: 0 !important; transform: scale(1.0); }
                  .print-content { box-shadow: none !important; border: none !important; }
                }
            `}</style>

            <div className="max-w-4xl mx-auto print-container">
                {/* Header buttons */}
                <div className="flex justify-between mb-4 no-print">
                    <button
                        onClick={() => navigate('/resume-builder')}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-700 font-semibold rounded-lg hover:bg-slate-100 border"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Editor
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700"
                    >
                        <Printer className="w-4 h-4" /> Save as PDF / Print
                    </button>
                </div>

                {/* Resume preview */}
                <div className="aspect-[8.5/11] w-full bg-white print-content shadow-lg">
                    <ResumeDisplay
                        resumeData={{
                            ...resumeData,
                            summary: resumeData.summary || "",
                            projects: resumeData.projects || [],
                            certifications: resumeData.certifications || [],
                        }}
                        template={resumeData.template || "modern"}
                    />
                </div>
            </div>
        </div>
    );
}
