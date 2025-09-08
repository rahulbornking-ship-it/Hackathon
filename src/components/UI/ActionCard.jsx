import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, Map, Brain, ArrowRight } from 'lucide-react';

// An object to map string names to the actual icon components
const icons = {
    FileText,
    Search,
    Map,
    Brain
};

export default function ActionCard({ title, icon, color, description, link }) {
     const colorClasses = {
        emerald: "bg-emerald-50 border-emerald-200 text-emerald-600 hover:shadow-emerald-200",
        blue: "bg-blue-50 border-blue-200 text-blue-600 hover:shadow-blue-200",
        purple: "bg-purple-50 border-purple-200 text-purple-600 hover:shadow-purple-200",
        pink: "bg-pink-50 border-pink-200 text-pink-600 hover:shadow-pink-200",
    };
    const IconComponent = icons[icon];

    return (
        <Link to={link} className="block">
            {/* ENHANCEMENT: Added hover:shadow-xl and a colored shadow (e.g., hover:shadow-purple-200) */}
            <div className={`bg-white rounded-xl border p-6 transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl ${colorClasses[color]}`}>
                <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-white/70 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                           {IconComponent && <IconComponent className={`w-6 h-6 ${colorClasses[color].replace('bg-','text-')}`} />}
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                            <p className="text-sm text-slate-600">{description}</p>
                        </div>
                    </div>
                    <ArrowRight className={`w-5 h-5 ${colorClasses[color].replace('bg-','text-')} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                </div>
            </div>
        </Link>
    );
};