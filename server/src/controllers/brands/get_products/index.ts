import { Request, Response } from "express";
import { IDbTools } from "../../../db/db_tools";
import helpers from "../../../lib/helpers";

const getProductsByBrand = async (req: Request, res: Response) => {
  try {
    const db: IDbTools = req.app.locals.db!;
    // works for GET /brands/:uid/products and for the old POST body style
    const uid = req.params.uid ?? req.body?.uid;

    if (!uid) {
      return helpers.sendError(res, "ბრენდის ID არ არის მითითებული");
    }

    const products = await db.select(
      `
      SELECT
        p.uid,
        p.image,
        p.stock,
        p.name,
        p.price,
        p.weight,
        p.description,
        p.created_at,

        JSON_OBJECT(
          'uid', c.uid,
          'name', c.name,
          'description', c.description,
          'image', c.image
        ) AS category,

        JSON_OBJECT(
          'uid', u.uid,
          'name', u.name
        ) AS unit,

        JSON_OBJECT(
          'uid', b.uid,
          'name', b.name,
          'description', b.description,
          'image', b.image
        ) AS brand,

        (
          SELECT COALESCE(
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'uid', si.uid,
                'sale_uid', si.sale_uid,
                'user_uid', si.user_uid,
                'product_uid', si.product_uid,
                'amount', si.amount,
                'type', si.type,
                'is_active', si.is_active,
                'created_at', si.created_at
              )
            ),
            JSON_ARRAY()
          )
          FROM sales_items si
          WHERE si.product_uid = p.uid
        ) AS sales_items

      FROM products p
      LEFT JOIN category c ON c.uid = p.category_uid
      LEFT JOIN units u ON u.uid = p.unit_uid
      LEFT JOIN brands b ON b.uid = p.brand_uid
      WHERE p.brand_uid = :uid
      ORDER BY p.created_at DESC
      `,
      { uid },
    );

    helpers.sendSuccess(res, products.list);
  } catch (error) {
    console.error("getProductsByBrand ERROR:", error);
    helpers.sendError(res, "პროდუქტების ჩატვირთვა ვერ მოხერხდა");
  }
};

export default getProductsByBrand;
