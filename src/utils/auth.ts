import jwt from 'jsonwebtoken';
import { ApiError } from './errors';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface TokenPayload {
  userId: string;
  address: string;
  type: 'user' | 'community';
}

export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifyToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError(401, 'Token expired', 'TOKEN_EXPIRED');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new ApiError(401, 'Invalid token', 'INVALID_TOKEN');
    }
    throw new ApiError(401, 'Authentication failed', 'AUTH_FAILED');
  }
};

// Simple hash function for bot tokens
export const hashToken = (token: string): string => {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Verify signature (simplified for demo - in production use proper Web3 signature verification)
export const verifySignature = (
  address: string,
  signature: string,
  message: string = 'WixMix Authentication'
): boolean => {
  // In production, implement proper EIP-191 or EIP-712 signature verification
  // For now, we accept any non-empty signature for demo purposes
  return signature.length >= 10;
};
