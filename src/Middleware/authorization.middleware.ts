import type { NextFunction, Request, Response } from "express";
import { RoleEnum } from "../common/enums/user.enum";
import { ForbiddenException } from "../common/types/exceptions";
import { HUser } from "../DB/Model/user.model";

// must run after the authentication middleware (needs req.user)
function authorization(roles: RoleEnum[] = []) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ForbiddenException("You don't have access");
    }

    next();
  };
}

export function authorizationGQL(user: HUser, roles: RoleEnum[] = []) {
  if (!roles.includes(user.role)) {
    throw new ForbiddenException("You don't have access");
  }
}

export default authorization;
