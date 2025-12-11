import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getLinks, addLink, deleteLink, updateLinkStatus, Link } from '../services/api';
import { LinkCard } from './LinkCard';

export const Dashboard: React.FC = () => {
  const { user, signOut, getToken } = useAuth();
  const [links, setLinks] = useState<Link[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      if (token) {
        const data = await getLinks(token);
        setLinks(data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load links.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput) return;

    try {
      setSubmitting(true);
      setError('');
      const token = await getToken();
      if (token) {
        // Optimistic UI update could go here, but scraping takes time so maybe show loading state
        const newLink = await addLink(token, urlInput);
        setLinks([newLink, ...links]);
        setUrlInput('');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to save link. Ensure it is a valid URL.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
        const token = await getToken();
        if (token) {
            await deleteLink(token, id);
            setLinks(links.filter(l => l.id !== id));
        }
    } catch (err) {
        console.error(err);
        alert('Failed to delete link');
    }
  };

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
      try {
          const token = await getToken();
          if (token) {
              const updated = await updateLinkStatus(token, id, !currentStatus);
              setLinks(links.map(l => l.id === id ? updated : l));
          }
      } catch (err) {
          console.error(err);
      }
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <header className="flex justify-between items-center mb-8 border-b pb-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Stash v2</h1>
            <p className="text-sm text-gray-500">Logged in as {user?.email}</p>
        </div>
        <button 
            onClick={() => signOut()} 
            className="text-sm text-gray-600 hover:text-gray-900 underline"
        >
            Sign Out
        </button>
      </header>

      {/* Add Link Form */}
      <form onSubmit={handleSubmit} className="mb-8 relative">
        <div className="flex gap-2">
            <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste a URL to stash..."
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            required
            />
            <button
            type="submit"
            disabled={submitting}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
            {submitting ? 'Stashing...' : 'Stash'}
            </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2 absolute">{error}</p>}
      </form>

      {/* List */}
      <div className="space-y-4">
        {loading ? (
            <div className="text-center text-gray-500 py-10">Loading your stash...</div>
        ) : links.length === 0 ? (
            <div className="text-center text-gray-500 py-10">Your stash is empty. Add a link above!</div>
        ) : (
            links.map(link => (
                <LinkCard 
                    key={link.id} 
                    link={link} 
                    onDelete={handleDelete}
                    onToggleRead={handleToggleRead}
                />
            ))
        )}
      </div>
    </div>
  );
};
