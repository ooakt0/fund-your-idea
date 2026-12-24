import React, { useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { Share2, DollarSign, MessageSquare, Bookmark, Calendar, BarChart, Tag } from 'lucide-react';
import { useIdeasStore } from '../store/ideasStore';
import { useAuthStore } from '../store/authStore';
import { useMessagesStore } from '../store/messagesStore';
import { isDemo } from '../supabaseClient';

const IdeaDetails: React.FC = () => {
  const allIdeas = useIdeasStore((s) => s.ideas);
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const [showContactForm, setShowContactForm] = useState(false);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const saved = useIdeasStore((s) => s.saved.includes(id ?? ''));
  const { toggleSaved, deleteIdea, loaded } = useIdeasStore();
  const send = useMessagesStore((s) => s.send);
  const navigate = useNavigate();
  
  // Find the idea with the matching id
  const idea = allIdeas.find(i => i.id === id);
  
  // If idea not found, go to the ideas page once we know what exists
  if (!idea && !loaded) return null;
  if (!idea) {
    return <Navigate to="/ideas" />;
  }
  
  const fundingPercentage = Math.min(Math.round((idea.currentFunding / idea.fundingGoal) * 100), 100);
  const createdDate = new Date(idea.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const isOwner = !idea.isSample && idea.creatorId === user?.id;
  // Sample ideas have nobody behind them to write to.
  const canContact = isAuthenticated && !isOwner && !(idea.isSample && !isDemo) && user?.role === 'investor';

  const handleSubmitMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      setNotice('In the live version, this message goes to the creator. The demo doesn\'t send it.');
    } else {
      try {
        await send(idea.id, idea.creatorId, message.trim());
        setNotice(`Message sent to ${idea.creatorName}. You'll find replies under Messages.`);
      } catch (err) {
        setNotice((err as Error).message || 'Your message wasn\'t sent. Please try again.');
        return;
      }
    }
    setMessage('');
    setShowContactForm(false);
  };

  const remove = async () => {
    if (!window.confirm('Delete this idea and its messages? This can\'t be undone.')) return;
    try {
      await deleteIdea(idea.id);
      navigate('/dashboard');
    } catch {
      setNotice('The idea wasn\'t deleted. Please try again.');
    }
  };
  
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice('Link copied.');
    } catch {
      setNotice('Copy the link from your address bar to share this idea.');
    }
  };

  return (
    <div className="pt-12 pb-12 bg-gray-50 min-h-screen">
      <div className="container-custom">
        <div className="mb-8">
          <Link to="/ideas" className="text-primary-600 hover:text-primary-700 flex items-center text-sm">
            ← Back to ideas
          </Link>
        </div>
        
        {notice && (
          <p role="status" className="mb-6 bg-primary-50 text-primary-800 rounded-lg px-4 py-3">{notice}</p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {idea.status === 'pending' && <p className="bg-accent-50 text-accent-700 rounded-lg px-4 py-3">Only you can see this idea until we've reviewed it.</p>}
            {idea.status === 'rejected' && <p className="bg-error-50 text-error-700 rounded-lg px-4 py-3">This idea wasn't approved, so only you can see it. You can edit it and send it for review again.</p>}
            {!isDemo && idea.isSample && <p className="bg-gray-100 text-gray-700 rounded-lg px-4 py-3">This is a sample idea, to show how a listing looks.</p>}
            {/* Idea Header */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <img
                src={idea.imageUrl}
                alt={idea.title}
                className="w-full h-64 md:h-80 object-cover"
              />
              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-50 text-primary-700 rounded-full">
                    {idea.category}
                  </span>
                  <span className="inline-block px-2 py-1 text-xs font-medium bg-secondary-50 text-secondary-700 rounded-full">
                    {idea.stage.charAt(0).toUpperCase() + idea.stage.slice(1)}
                  </span>
                </div>
                
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">{idea.title}</h1>
                
                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <span>By {idea.creatorName}</span>
                  <span className="mx-2">•</span>
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>{createdDate}</span>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  {canContact && (
                    <button 
                      onClick={() => setShowContactForm(true)}
                      className="btn btn-primary"
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Contact Creator
                    </button>
                  )}
                  
                  {isOwner && !isDemo && <Link to={`/ideas/${idea.id}/edit`} className="btn btn-primary">Edit</Link>}
                  {isOwner && !isDemo && <button className="btn btn-outline" onClick={remove}>Delete</button>}
                  {(isAuthenticated || isDemo) && <button className="btn btn-outline" onClick={() => toggleSaved(idea.id)} aria-pressed={saved}>
                    <Bookmark className="h-4 w-4 mr-2" fill={saved ? 'currentColor' : 'none'} />
                    {saved ? 'Saved' : 'Save'}
                  </button>}
                  
                  <button className="btn btn-outline" onClick={share}>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </button>
                </div>
              </div>
            </div>
            
            {/* Description */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About This Idea</h2>
              <p className="text-gray-700 mb-4 whitespace-pre-line break-words">
                {idea.description}
              </p>
            </div>
            
            {/* Tags */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-3">
                <Tag className="h-5 w-5 text-gray-500 mr-2" />
                <h3 className="text-lg font-bold text-gray-900">Tags</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {idea.tags.map((tag) => (
                  <span 
                    key={tag} 
                    className="inline-block px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full hover:bg-gray-200 cursor-pointer"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Funding Status */}
            {isDemo ? <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Funding Status</h3>
              
              <div className="mb-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-2xl font-bold text-gray-900">${idea.currentFunding.toLocaleString()}</span>
                    <span className="text-sm text-gray-500 ml-1">raised</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    of ${idea.fundingGoal.toLocaleString()} goal
                  </div>
                </div>
                
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-primary-600 h-2.5 rounded-full"
                    style={{ width: `${fundingPercentage}%` }}
                  ></div>
                </div>
                
                <div className="mt-2 flex justify-between text-sm">
                  <span className="font-medium text-gray-900">{fundingPercentage}% funded</span>
                </div>
              </div>
              
              {isAuthenticated && user?.role === 'investor' && (
                <button className="btn btn-primary w-full" onClick={() => setNotice('This is a demo, so investing is switched off.')}>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Invest in this Idea
                </button>
              )}
              
              {(!isAuthenticated || user?.role !== 'investor') && (
                <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="btn btn-primary w-full">
                  {isAuthenticated ? 'Go to Dashboard' : 'Try the demo as an investor'}
                </Link>
              )}
            </div> : (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-1">Looking for</h3>
                <p className="text-2xl font-bold text-gray-900">${idea.fundingGoal.toLocaleString()}</p>
                <p className="mt-3 text-sm text-gray-600">Fund Your Idea makes introductions only. It doesn't check ideas or people, or handle money. Get your own advice before you invest.</p>
                {!isAuthenticated && <Link to="/signup" className="btn btn-primary w-full mt-4">Sign up to contact the creator</Link>}
              </div>
            )}
            
            {/* Creator Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">About the Creator</h3>
              
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                  {idea.creatorName.charAt(0)}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">{idea.creatorName}</p>
                  <p className="text-xs text-gray-500">Creator</p>
                </div>
              </div>
              
              
              {canContact && !showContactForm && (
                <button 
                  onClick={() => setShowContactForm(true)}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center"
                >
                  <MessageSquare className="h-4 w-4 mr-1" />
                  Contact Creator
                </button>
              )}
              
              {showContactForm && (
                <form onSubmit={handleSubmitMessage} className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Message
                  </label>
                  <textarea
                    rows={3}
                    className="input resize-none"
                    placeholder="Hi, I'm interested in your idea..."
                    aria-label="Your message"
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  ></textarea>
                  <div className="mt-3 flex space-x-2">
                    <button type="submit" className="btn btn-primary btn-sm">
                      Send Message
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-outline btn-sm"
                      onClick={() => setShowContactForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
            
            {/* Idea Stats */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center mb-3">
                <BarChart className="h-5 w-5 text-gray-500 mr-2" />
                <h3 className="text-lg font-bold text-gray-900">Idea Stats</h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Created on</span>
                  <span className="text-sm font-medium">{createdDate}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Category</span>
                  <span className="text-sm font-medium">{idea.category}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Stage</span>
                  <span className="text-sm font-medium capitalize">{idea.stage}</span>
                </div>
              </div>
            </div>
            
            {/* Similar Ideas */}
            {allIdeas.some((i) => i.id !== idea.id && i.category === idea.category) && <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Similar Ideas</h3>
              
              <div className="space-y-4">
                {allIdeas
                  .filter(i => i.id !== idea.id && i.category === idea.category)
                  .slice(0, 2)
                  .map((similarIdea) => (
                    <Link 
                      key={similarIdea.id} 
                      to={`/ideas/${similarIdea.id}`}
                      className="block group"
                    >
                      <div className="flex items-center">
                        <img
                          src={similarIdea.imageUrl}
                          alt={similarIdea.title}
                          className="w-16 h-16 rounded object-cover"
                        />
                        <div className="ml-3">
                          <h4 className="text-sm font-medium text-gray-900 group-hover:text-primary-600">
                            {similarIdea.title}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {isDemo ? `$${similarIdea.currentFunding.toLocaleString()} raised` : `Looking for $${similarIdea.fundingGoal.toLocaleString()}`}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
              </div>
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdeaDetails;