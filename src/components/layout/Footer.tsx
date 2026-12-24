import React from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';

const Footer: React.FC = () => (
  <footer className="bg-gray-900 text-white">
    <div className="container-custom py-12 flex flex-col md:flex-row md:items-start md:justify-between gap-8">
      <div className="max-w-sm">
        <Link to="/" className="flex items-center space-x-2">
          <Lightbulb className="h-8 w-8 text-primary-400" />
          <span className="text-xl font-bold">Fund Your Idea</span>
        </Link>
        <p className="mt-4 text-gray-400">Connecting people who have ideas with people who want to back them.</p>
      </div>
      <nav className="flex gap-8" aria-label="Footer">
        <Link to="/ideas" className="text-gray-400 hover:text-white transition-colors">Browse ideas</Link>
        <Link to="/how-it-works" className="text-gray-400 hover:text-white transition-colors">How it works</Link>
        <a href="https://ooaktech.com" className="text-gray-400 hover:text-white transition-colors">Built by Ooaktech</a>
      </nav>
    </div>
  </footer>
);

export default Footer;
