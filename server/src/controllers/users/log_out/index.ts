import { Request, Response } from "express";
import helpers from "../../../lib/helpers";

const handleLogOut = async (req: Request, res: Response) => {
  try {

    helpers.sendSuccess(res, { message: "Logged out successfully" });

// eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    helpers.sendError(res, "An error occurred during logout");
  }
};
export default handleLogOut;
