import { Request, Response } from "express";
import { IDbTools } from "../../../db/db_tools";
import { checkoutSchema, validateSchema } from "../../../lib/validation";
import helpers from "../../../lib/helpers";
import { createFlittCheckout } from "../../../lib/flitt";

const makeCheckout = async (req: Request, res: Response) => {
  let total = 0;
  const db: IDbTools = req.app.locals.db!;
  const body = req.body;
  const validate = validateSchema(checkoutSchema, body);
  if (!validate.success) {
    return helpers.sendError(res, validate.error);
  }
  const data = validate.data;
  const subtotal = data.items.reduce((acc, el) => acc + el.price * el.quantity, 0);
  // for (const item of data.items) {
  //   const existingProduct = await
  // }
  const subtotalInTetri = Math.round(subtotal * 100);

  const createOrder = await db.insert("orders", {
    customerUid: data.customer.uid ?? null,

    customerName: `${data.customer.firstName} ${data.customer.lastName}`,
    customerPhone: data.customer.phone,
    customerEmail: data.customer.email || null,

    status: "PENDING",

    subtotal: subtotalInTetri,
    shippingCost: 0,
    total: subtotalInTetri,

    shippingAddress: JSON.stringify({
      address: data.customer.address,
      city: data.customer.city,
      comment: data.customer.comment,
    }),
  });
  if (createOrder.error) {
    return helpers.sendError(res, createOrder.error.message);
  }
  if (data.items.length > 0) {
    for (const item of data.items) {
      const total = item.price * item.quantity * 100;
      const orderItem = await db.insert("order_items", {
        orderUid: createOrder.uid,
        productUid: item.product_uid,
        quantity: item.quantity,
        price: Math.round(item.price * 100),
        total,
      });
      if (orderItem.error) {
        return helpers.sendError(res, orderItem.error.message)
      }
    }
  }

  const flitt = await createFlittCheckout({
    order_id: String(createOrder.uid),
    amount: subtotalInTetri,
    order_desc: `Keyboard store order #${createOrder.uid}`,
  });

  return res.status(200).json({
    checkoutUrl: flitt.checkoutUrl,
  });
};
export default makeCheckout;
