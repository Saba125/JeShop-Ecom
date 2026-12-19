import { Request, Response } from "express";
import { IDbTools } from "../../../db/db_tools";
import helpers from "../../../lib/helpers";

const getProductsByBrand = async (req: Request, res: Response) => {
  const db: IDbTools = req.app.locals.db;
  const body = req.body;

  const products = await db.select(
    `SELECT p.*
     FROM brand b
     LEFT JOIN products p ON p.brand_ui = b.uid
     WHERE b.uid = :uid`,
    {
      uid: body.uid
    }
  );

  helpers.sendSuccess(res, products.list);
};

export default getProductsByBrand;
