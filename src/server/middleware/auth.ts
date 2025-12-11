import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-dev-key';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
      };
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  let token = '';
  
  // Check Headers
  const authHeader = req.headers.authorization || req.headers['x-auth-token'] as string;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (authHeader) {
     token = authHeader;
  }

  // Check Query (for GET/DELETE)
  if (!token && req.query.token) {
      token = req.query.token as string;
  }

  // Check Body (for POST/PATCH)
  // Note: req.body might be undefined if not parsed yet, but express.json() is before this.
  if (!token && req.body && req.body.token) {
      token = req.body.token;
  }

  if (!token) {
    console.log('Auth Middleware: No token provided. Headers/Body/Query checked.');
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
    // console.log('Auth Middleware: Verified user', decoded.email);
    req.user = { id: decoded.userId, email: decoded.email };
    next();
  } catch (error) {
    console.error('Auth Middleware: Token verification failed:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
