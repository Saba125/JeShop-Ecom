import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../lib/config";
import { IDbTools } from "../db/db_tools";
import { IUser } from "../interfaces/user";
import helpers from "../lib/helpers";

declare global {
  namespace Express {
    export interface Request {
      user?: IUser;
    }
  }
}


export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const db: IDbTools = req.app.locals.db!;

    const authorizationHeader = req.headers.authorization;
    console.log(authorizationHeader)
    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
      return helpers.sendError(res, "Authorization header not found");
    }

    const token = authorizationHeader.split(" ")[1];

    const verify: any = jwt.verify(token, config.JWT_SECRET);

    const user = (await db.selectSingle(
      `
      SELECT u.*,
        COALESCE(
          JSON_ARRAYAGG(
            JSON_OBJECT(
              'uid', a.uid,
              'address_text', a.address_text,
              'address_lng', a.address_lng,
              'address_lat', a.address_lat
            )
          ),
          JSON_ARRAY()
        ) AS addresses
      FROM users u
      LEFT JOIN addresses a ON a.user_uid = u.uid
      WHERE u.uid = :uid
      GROUP BY u.uid
      `,
      {
        uid: verify.uid,
      }
    )) as IUser;

    if (!user) {
      return helpers.sendError(res, "User not found");
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return helpers.sendError(res, error);
  }
}

