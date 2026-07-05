import React from 'react';
import { Github, Twitter, Mail, Music } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="glass border-t border-white/5 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Music className="text-white" size={24} />
              </div>
              <span className="text-2xl font-bold tracking-tighter">BeatX</span>
            </div>
            <p className="text-slate-400 max-w-xs">
              Empowering creators with AI-driven musical innovation. Your lyrics, our melody.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-6 uppercase tracking-widest text-xs text-slate-500">Platform</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li><a href="/dashboard" className="hover:text-primary transition-colors">Dashboard</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Explore</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-6 uppercase tracking-widest text-xs text-slate-500">Connect</h4>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-primary transition-colors border border-white/5">
                <Twitter size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-primary transition-colors border border-white/5">
                <Github size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-primary transition-colors border border-white/5">
                <Mail size={18} />
              </a>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-white/5 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} BeatX AI. All rights reserved. Built for College Minor Project.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
