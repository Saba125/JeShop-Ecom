import { Request, Response } from "express";
import { getDbTools } from "../../../db/db_tools";
import helpers from "../../../lib/helpers";

const flittCallback = async(req:Request,res:Response) => {
  const db = await getDbTools();
  const body = req.body;
  const existingOrder = await db.selectSingle("SELECT * FROM orders WHERE uid = :uid", {
    uid: body.order_id
  });
  if (!existingOrder) {
    return helpers.sendError(res, "ორდერი ვერ მოიძებნა!")
  }
  await db.update("orders", {
    uid: existingOrder.uid,
  })
};
export default flittCallback;
