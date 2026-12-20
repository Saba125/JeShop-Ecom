import { Request, Response } from "express";
import { IDbTools } from "../../../db/db_tools";
import helpers from "../../../lib/helpers";

const getProductsByBrand = async (req: Request, res: Response) => {
  try {
    const db: IDbTools = req.app.locals.db;

    console.log("BODY:", req.body);
    console.log("UID:", req.body?.uid);

  const products = await db.select(
  `SELECT
      b.uid AS brand_uid,
      b.name AS brand_name,
      COALESCE(
        JSON_ARRAYAGG(
        JSON_OBJECT(
        'name', p.name,
        'description', p.description,
        'image', p.image,
        'stock', p.stock,
        'brand_uid', p.brand_uid
        )
        ),
        JSON_ARRAY()
      ) AS products
   FROM brands b
   LEFT JOIN products p ON p.brand_uid = b.uid
   WHERE b.uid = :uid
   GROUP BY b.uid, b.name`,
  {
    uid: req.body.uid
  }
);

    helpers.sendSuccess(res, products.list);
  } catch (error) {
    console.error("getProductsByBrand ERROR:", error);
    res.status(500).json({ error: String(error) });
  }
};

export default getProductsByBrand;
