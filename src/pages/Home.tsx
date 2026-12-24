import React from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb as LightBulb, ArrowRight, Users, DollarSign } from 'lucide-react';
import { useIdeasStore } from '../store/ideasStore';

const Home: React.FC = () => {
  const allIdeas = useIdeasStore((s) => s.ideas);
  // Get a few ideas to showcase
  const featuredIdeas = allIdeas.slice(0, 3);
  
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 text-white py-20 md:py-28">
        <div className="container-custom px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="md:w-1/2 md:pr-8">
                <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4 animate-slide-up">
                  Turn Your Ideas Into <span className="text-accent-300">Reality</span>
                </h1>
                <p className="text-lg md:text-xl text-gray-200 mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                  Connect with investors who believe in your vision and get the resources you need to bring your ideas to life.
                </p>
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                  <Link to="/signup" className="btn bg-accent-500 hover:bg-accent-600 text-white px-6 py-3 rounded-md text-lg">
                    Get Started
                  </Link>
                  <Link to="/how-it-works" className="btn bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-md text-lg backdrop-blur-sm">
                    Learn More
                  </Link>
                </div>
              </div>
              <div className="hidden md:block md:w-1/2 pl-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                <img 
                  src="https://images.pexels.com/photos/7413915/pexels-photo-7413915.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" 
                  alt="Startup team meeting" 
                  className="rounded-lg shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Fund Your Idea connects innovative creators with passionate investors through a simple process.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mb-4 text-primary-600">
                <LightBulb className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Share Your Vision</h3>
              <p className="text-gray-600">
                Create a detailed profile of your idea, including your vision, goals, and funding requirements.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-secondary-100 rounded-full flex items-center justify-center mb-4 text-secondary-600">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Connect with Investors</h3>
              <p className="text-gray-600">
                Engage with potential investors who are interested in your idea and share your passion.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center mb-4 text-accent-600">
                <DollarSign className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Secure Funding</h3>
              <p className="text-gray-600">
                Receive financial backing to develop your idea and turn your concept into a successful venture.
              </p>
            </div>
          </div>
          
          <div className="text-center mt-10">
            <Link to="/how-it-works" className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium">
              Learn more about our process
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Ideas Section */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Featured Ideas</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover some of the innovative ideas currently seeking funding on our platform.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredIdeas.map((idea) => (
              <div key={idea.id} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-gray-200">
                <img
                  src={idea.imageUrl}
                  alt={idea.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="flex mb-2">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-50 text-primary-700 rounded-full">
                      {idea.category}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{idea.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{idea.description}</p>
                  
                  {/* Funding Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">${idea.currentFunding.toLocaleString()} raised</span>
                      <span className="text-gray-500">
                        {Math.round((idea.currentFunding / idea.fundingGoal) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${Math.min(Math.round((idea.currentFunding / idea.fundingGoal) * 100), 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <Link
                    to={`/ideas/${idea.id}`}
                    className="inline-flex items-center font-medium text-primary-600 hover:text-primary-700"
                  >
                    View details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-10">
            <Link to="/ideas" className="btn btn-primary">
              Explore All Ideas
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Bring Your Idea to Life?</h2>
          <p className="text-xl text-gray-200 mb-8 max-w-3xl mx-auto">
            Post an idea as a creator, or browse as an investor.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link to="/signup" className="btn bg-white text-primary-800 hover:bg-gray-100 px-6 py-3 rounded-md text-lg">
              Try It Out
            </Link>
            <Link to="/ideas" className="btn bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-md text-lg backdrop-blur-sm">
              Browse Ideas
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;