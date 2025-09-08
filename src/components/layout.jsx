import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet, NavLink } from "react-router-dom";
import { supabase } from '../supabaseClient.js';
import { 
  LayoutDashboard, FileText, Search, Map, Brain, BookOpen, MessageSquare, 
  User as UserIcon, Menu, X, Info, LogOut, Loader2
} from "lucide-react";

// Simplified DropdownMenu components
const DropdownMenuContext = React.createContext();
const DropdownMenu = ({ children }) => {
    const { isOpen, setIsOpen } = React.useContext(DropdownMenuContext);
    return <div onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)} className="relative inline-block text-left">{children}</div>;
};
const DropdownMenuTrigger = ({ children }) => {
    return <button type="button">{children}</button>;
};
const DropdownMenuContent = ({ children }) => {
    const { isOpen } = React.useContext(DropdownMenuContext);
    if (!isOpen) return null;
    return <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"><div className="py-1">{children}</div></div>;
};
const DropdownMenuItem = ({ children, onSelect }) => <button onClick={onSelect} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">{children}</button>;
const DropdownMenuLabel = ({ children }) => <div className="px-4 py-2 text-sm text-gray-500">{children}</div>;
const DropdownMenuSeparator = () => <div className="border-t border-gray-100 my-1" />;

const navigationItems = [
    { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    { title: "Resume Builder", to: "/resume-builder", icon: FileText },
    { title: "Resume Analyzer", to: "/resume-analyzer", icon: Search },
    { title: "Career Roadmap", to: "/career-roadmap", icon: Map },
    { title: "Skill Assessment", to: "/skill-assessment", icon: Brain },
    { title: "Learning Hub", to: "/learning-hub", icon: BookOpen },
    { title: "AI Assistant", to: "/ai-assistant", icon: MessageSquare },
    { title: "About Us", to: "/about-us", icon: Info },
];

export default function Layout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
    const [user, setUser] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            const currentUser = session?.user;
            setUser(currentUser ?? null);
            if (!currentUser && location.pathname !== '/signin') {
                navigate('/signin');
            }
            setIsLoading(false);
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, [navigate, location.pathname]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/signin');
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;
    }
    
    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
                <div className="px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-4">
                            <button className="text-slate-800" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                                <Menu className="w-6 h-6" />
                            </button>
                            <Link to="/dashboard" className="flex items-center gap-3">
                                <div className="w-10 h-10 flex items-center justify-center">
                                    <img src="/logo.jpg" alt="NexaGen AI Logo" className="w-full h-full object-contain" />
                                </div>
                                <div className="hidden sm:block"><h1 className="text-xl font-bold text-slate-800">NexaGen AI</h1></div>
                            </Link>
                        </div>
                        <DropdownMenuContext.Provider value={{ isOpen: isDropdownOpen, setIsOpen: setIsDropdownOpen }}>
                            <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <div className="relative h-10 w-10 rounded-full overflow-hidden border cursor-pointer">
                                        {user?.user_metadata?.avatar_url ? (
                                            <img src={user.user_metadata.avatar_url} alt="Profile" className="w-full h-full object-cover rounded-full" />
                                        ) : (
                                            <div className="w-full h-full bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-sm">
                                                {user?.user_metadata?.full_name?.split(' ').map(n=>n[0]).join('') || user?.email?.charAt(0).toUpperCase() || 'U'}
                                            </div>
                                        )}
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuLabel>
                                        <p className="text-sm font-medium text-slate-800">{user?.user_metadata?.full_name || user?.email}</p>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onSelect={() => navigate("/profile")}><UserIcon className="mr-2 h-4 w-4" />Profile</DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onSelect={handleLogout}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </DropdownMenuContext.Provider>
                    </div>
                </div>
            </nav>

            <div className="relative flex">
                <aside className={`fixed lg:relative inset-y-0 left-0 z-40 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="flex flex-col h-full pt-6">
                        <nav className="flex-1 px-4 pb-4 space-y-1">
                            {navigationItems.map(item => {
                                const isActive = location.pathname === item.to;
                                return <NavLink key={item.title} to={item.to} onClick={() => window.innerWidth < 1024 && setIsSidebarOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm ${isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-100'}`}><item.icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-slate-500'}`} />{item.title}</NavLink>
                            })}
                        </nav>
                    </div>
                </aside>
                
                <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:ml-0' : 'lg:-ml-64'}`}>
                    <div className="bg-slate-50 min-h-[calc(100vh-4rem)]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}