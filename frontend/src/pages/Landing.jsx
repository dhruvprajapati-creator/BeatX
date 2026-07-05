import React from 'react';
import { Link } from 'react-router-dom';
import { Music2, Mic2, Cpu, Download, ArrowRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';

const Landing = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 md:pt-32 md:pb-52 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-6xl md:text-8xl font-extrabold mb-8 leading-tight">
                Turn Your <span className="gradient-text">Lyrics</span> <br />
                Into Studio <span className="gradient-text">Hits</span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-400 mb-12 max-w-2xl mx-auto">
                The ultimate AI companion for songwriters. Generate complete tracks with professional vocals and custom arrangements in seconds.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                <Link to="/register" className="btn-primary px-8 py-4 text-lg flex items-center group">
                  Get Started Free <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                <button className="glass px-8 py-4 rounded-xl text-lg hover:bg-white/5 transition-colors flex items-center">
                  <Play className="mr-2" size={20} fill="currentColor" /> View Demo
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-full h-full">
          <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[60%] bg-secondary/20 blur-[120px] rounded-full" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-900/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Mic2 className="text-primary" />}
              title="AI Vocal Synthesis"
              description="High-fidelity male and female voices that capture the emotion of your lyrics."
            />
            <FeatureCard 
              icon={<Music2 className="text-secondary" />}
              title="Genre Customization"
              description="From soulful Jazz to high-energy EDM, customize every aspect of your sound."
            />
            <FeatureCard 
              icon={<Cpu className="text-purple-400" />}
              title="Intelligent Mastering"
              description="Advanced AI algorithms ensure your track is radio-ready the moment it's generated."
            />
          </div>
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="py-20 border-t border-white/5">
        <div className="container mx-auto px-4 text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-4xl font-bold mb-2">50k+</div>
              <div className="text-slate-500">Songs Generated</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">12k+</div>
              <div className="text-slate-500">Active Creators</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">98%</div>
              <div className="text-slate-500">Satisfaction Rate</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">6</div>
              <div className="text-slate-500">Music Genres</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="glass p-8 rounded-3xl hover:border-primary/50 transition-all duration-300 group">
    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-2xl font-bold mb-4">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{description}</p>
  </div>
);

export default Landing;
