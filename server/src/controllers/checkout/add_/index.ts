import { Request, Response } from "express";
import { IDbTools } from "../../../db/db_tools";
import { checkoutSchema, validateSchema } from "../../../lib/validation";
import helpers from "../../../lib/helpers";

const makeCheckout = async(req:Request, res:Response) => {
  const db: IDbTools = req.app.locals.db!;
  const body = req.body;
  const validate = validateSchema(checkoutSchema, body);
  if (!validate.success) {
        return helpers.sendError(res, validate.error);
  };
  const data = validate.data;
  const subtotal = data.items.reduce(
  (acc, el) => acc + el.price * el.quantity,
  0
);

const subtotalInTetri = Math.round(subtotal * 100);

  const createOrder = await db.insert("orders", {
    customerUid: data.customer.uid,
    customerName: `${data.customer.firstName} ${data.customer.lastName}`,
    customerEmail: data.customer.email,
    status: "PENDING",

  })
};
export default makeCheckout;
