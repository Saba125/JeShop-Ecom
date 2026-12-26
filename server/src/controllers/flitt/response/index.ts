import { Request, Response } from "express";

const flittResponse = async(req:Request, res:Response) => {

  return res.redirect(
    303,
    `${process.env.STORE_URL}/checkout/success`
  );
};
export default flittResponse;
