import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">404</h1>
      <h2 className="text-2xl font-semibold text-white mt-4">Page Not Found</h2>
      <p className="text-gray-400 mt-2 max-w-md">The page you are looking for doesn't exist or has been moved.</p>
      <Link to="/" className="glass-button px-8 py-3 mt-8">
        Return to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
