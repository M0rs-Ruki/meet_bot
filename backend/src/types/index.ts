import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: string | JwtPayload;
}

export interface UserPayload extends JwtPayload {
  id: string;
  email: string;
}
