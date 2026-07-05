import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Music, LayoutDashboard, Library, User as UserIcon, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="h-20 border-b border-white/5 flex items-center px-4 md:px-8 bg-background/50 backdrop-blur-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Music className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight">Beat<span className="text-primary">X</span></span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          {user ? (
            <>
              <NavLink to="/dashboard" active={isActive('/dashboard')} icon={<LayoutDashboard size={18} />} label="Dashboard" />
              <NavLink to="/library" active={isActive('/library')} icon={<Library size={18} />} label="Library" />
              <NavLink to="/profile" active={isActive('/profile')} icon={<UserIcon size={18} />} label="Profile" />
              <button onClick={logout} className="flex items-center space-x-1 text-slate-400 hover:text-white transition-colors">
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-300 hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, active, icon, label }) => (
  <Link 
    to={to} 
    className={`flex items-center space-x-2 transition-colors ${active ? 'text-primary' : 'text-slate-400 hover:text-white'}`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </Link>
);

export default Navbar;
