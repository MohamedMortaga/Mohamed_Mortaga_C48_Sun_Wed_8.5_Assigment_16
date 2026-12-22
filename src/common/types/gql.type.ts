import { JwtPayload } from "jsonwebtoken";
import { HUser } from "../../DB/Model/user.model";
import { Request } from "express";

export interface IContext {
  user: HUser;
  payload: JwtPayload;
  req: Request;
}
