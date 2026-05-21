import { Request, Response, NextFunction } from "express";
import { db } from "../database/mongodb";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
      };
    }
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let teacher = await db.user.findFirst({
      where: { email: "john.doe@veda.ai" },
    });

    if (!teacher) {
      teacher = await db.user.create({
        data: {
          email: "john.doe@veda.ai",
          name: "John Doe",
          avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
          role: "TEACHER",
        },
      });
    }

    req.user = {
      id: teacher.id,
      role: teacher.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};
