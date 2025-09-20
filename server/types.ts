import { Request } from "express";
import type { User, ArtisanProfile } from "@shared/schema";

declare global {
  namespace Express {
    interface Request {
      user?: User;
      artisan?: ArtisanProfile;
    }
  }
}

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export {};