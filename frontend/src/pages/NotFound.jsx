import React from 'react';
import { Link } from 'react-router-dom';
import { Music } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center text-center px-4">
      <Music className="text-primary mb-6 animate-bounce" size={64} />
      <h1 className="text-6xl font-extrabold mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-6 text-slate-300">Lost in the Melody?</h2>
      <p className="text-slate-500 mb-10 max-w-md">
        The page you're looking for doesn't exist or has been moved to a different frequency.
      </p>
      <Link to="/" className="btn-primary">
        Return Home
      </Link>
    </div>
  );
};

export default NotFound;
