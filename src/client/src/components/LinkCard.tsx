import React from 'react';
import { Link } from '../services/api';

interface LinkCardProps {
  link: Link;
  onDelete: (id: string) => void;
  onToggleRead: (id: string, currentStatus: boolean) => void;
}

export const LinkCard: React.FC<LinkCardProps> = ({ link, onDelete, onToggleRead }) => {
  return (
    <div className={`p-4 rounded-lg shadow-sm border ${link.isRead ? 'bg-gray-100 border-gray-200' : 'bg-white border-gray-200'} mb-4 transition-all hover:shadow-md`}>
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-semibold text-gray-900 truncate pr-4">
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {link.title || link.url}
          </a>
        </h3>
        <div className="flex space-x-2">
            <button 
                onClick={() => onToggleRead(link.id, link.isRead)}
                className={`text-sm px-2 py-1 rounded ${link.isRead ? 'bg-gray-300 text-gray-700' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
            >
                {link.isRead ? 'Mark Unread' : 'Mark Read'}
            </button>
            <button 
                onClick={() => onDelete(link.id)}
                className="text-sm px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100"
            >
                Delete
            </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-500 mt-1 truncate">{link.url}</p>
      
      {link.summary && (
        <div className="mt-3 text-gray-700 text-sm leading-relaxed border-l-4 border-indigo-100 pl-3">
          {link.summary}
        </div>
      )}

      {link.tags && link.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {link.tags.map((tag, idx) => (
            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-800">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
