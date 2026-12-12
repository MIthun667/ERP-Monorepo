declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
      actorUserId?: string;
      actorRoleCodes?: string[];
    }
  }
}

export {};
