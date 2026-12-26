import { Request, Response } from "express";
import { getDbTools } from "../../../db/db_tools";
import helpers from "../../../lib/helpers";
import { IOrder } from "../../../interfaces/order";

const flittCallback = async(req:Request,res:Response) => {
  console.log(`i am here`)
  const db = await getDbTools();
  const body = req.body;
  const existingOrder: IOrder = await db.selectSingle("SELECT * FROM orders WHERE uid = :uid", {
    uid: body.order_id
  }) as IOrder
  if (!existingOrder) {
    return helpers.sendError(res, "ორდერი ვერ მოიძებნა!")
  }
 const updateOrder= await db.update("orders", {
    uid: existingOrder.uid,
    status: body.response_status === "success" ? "PROCESSING" : "PENDING"
  })
  if (updateOrder.error) {
    return helpers.sendError(res, updateOrder.error.message)
  };
  const createPayment = await db.insert("payments", {
    orderUid: existingOrder.uid,
    paymentId: body.payment_id,
    amount: Number(body.amount),
    currency: body.currency,
    status: body.response_status === "success" ? "PAID" : "FAILED",
    failureReason: body.response_description,
    metadata: body.additional_info
  })
  if (createPayment.error) {
    return helpers.sendError(res, createPayment.error.message)
  };
  return helpers.sendSuccess(res, "გადახდა წარმატებით დასრულდა!")

};
export default flittCallback;
