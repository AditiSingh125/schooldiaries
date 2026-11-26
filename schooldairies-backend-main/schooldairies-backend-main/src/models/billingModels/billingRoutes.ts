import { RequestHandler, Router } from "express";
import billingService from "./billingService";
import { verifyToken } from "../../utils/auth";

const billingRouter = Router();

billingRouter.use(verifyToken());

billingRouter.route("/")
  .post(billingService.createInvoice as RequestHandler)
  .get(billingService.getAllInvoices as RequestHandler);

export default billingRouter;
