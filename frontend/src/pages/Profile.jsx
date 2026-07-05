import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Calendar, ShieldCheck } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  if (!user) return <div className="p-20 text-center">Please login to view profile.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-12 gradient-text">My Profile</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass p-8 rounded-3xl text-center">
          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
            <User size={48} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold">{user.username}</h2>
          <p className="text-slate-400 mt-1">Creator</p>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="glass p-8 rounded-3xl space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <Mail className="text-slate-400" size={20} />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase font-bold tracking-wider">Email Address</div>
                <div className="text-lg font-medium">{user.email}</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <Calendar className="text-slate-400" size={20} />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase font-bold tracking-wider">Member Since</div>
                <div className="text-lg font-medium">May 2026</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <ShieldCheck className="text-slate-400" size={20} />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase font-bold tracking-wider">Account Status</div>
                <div className="text-lg font-medium text-green-400">Verified</div>
              </div>
            </div>
          </div>

          <div className="glass p-8 rounded-3xl">
            <h3 className="text-xl font-bold mb-4">Subscription Plan</h3>
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex justify-between items-center">
              <div>
                <div className="font-bold text-primary">Free Tier</div>
                <div className="text-sm text-slate-400">10 songs per month</div>
              </div>
              <button className="text-sm font-bold hover:underline">Upgrade to Pro</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
