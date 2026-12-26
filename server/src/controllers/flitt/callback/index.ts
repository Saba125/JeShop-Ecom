import { Request, Response } from "express";

const flittCallback = async(req:Request,res:Response) => {
  const body = req.body;
  console.log(body);
};
export default flittCallback;
