import React from 'react';
import { FileText, Map, Brain, Award } from 'lucide-react';

// An object to map string names to the actual icon components
const icons = {
    FileText,
    Map,
    Brain,
    Award
};

export default function StatCard({ icon, label, value, color }) {
    const colorClasses = {
        emerald: "bg-emerald-50 border-emerald-200 text-emerald-700",
        blue: "bg-blue-50 border-blue-200 text-blue-700",
        purple: "bg-purple-50 border-purple-200 text-purple-700",
        pink: "bg-pink-50 border-pink-200 text-pink-700",
    };
    const iconColor = {
        emerald: "text-emerald-600",
        blue: "text-blue-600",
        purple: "text-purple-600",
        pink: "text-pink-600",
    };
    const IconComponent = icons[icon];

    return (
        <div className={`bg-white rounded-xl border p-5 transition-transform transform hover:-translate-y-1 ${colorClasses[color]}`}>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/70 rounded-xl flex items-center justify-center">
                    {IconComponent && <IconComponent className={`w-6 h-6 ${iconColor[color]}`} />}
                </div>
                <div>
                    <p className="text-2xl font-bold text-slate-800">{value}</p>
                    <p className="text-sm font-medium">{label}</p>
                </div>
            </div>
        </div>
    );
}