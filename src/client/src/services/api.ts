const API_BASE = '/api/v1';

export interface Link {
  id: string;
  url: string;
  title?: string;
  summary?: string;
  tags: string[];
  createdAt: string;
  isRead: boolean;
}

export const getLinks = async (token: string): Promise<Link[]> => {
  const response = await fetch(`${API_BASE}/links?token=${encodeURIComponent(token)}`, {
    credentials: 'include',
    headers: {
      // No custom headers to avoid Preflight
    },
  });
  if (!response.ok) throw new Error('Failed to fetch links');
  return response.json();
};

export const addLink = async (token: string, url: string): Promise<Link> => {
  const response = await fetch(`${API_BASE}/links`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      // No custom headers
    },
    body: JSON.stringify({ url, token }),
  });
  if (!response.ok) throw new Error('Failed to add link');
  return response.json();
};

export const updateLinkStatus = async (token: string, id: string, isRead: boolean): Promise<Link> => {
  const response = await fetch(`${API_BASE}/links/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ isRead, token }),
  });
  if (!response.ok) throw new Error('Failed to update link');
  return response.json();
};

export const deleteLink = async (token: string, id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/links/${id}?token=${encodeURIComponent(token)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to delete link');
};
