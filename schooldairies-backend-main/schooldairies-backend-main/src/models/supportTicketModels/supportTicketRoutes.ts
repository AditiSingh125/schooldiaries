import { RequestHandler, Router } from "express";
import supportTicketService from "./supportTicketService";
import { verifyToken } from "../../utils/auth";

const supportTicketRouter = Router();

supportTicketRouter.use(verifyToken());

supportTicketRouter.route("/")
  .post(supportTicketService.createTicket as RequestHandler)
  .get(supportTicketService.getAllTickets as RequestHandler);

supportTicketRouter.route("/:id")
  .patch(supportTicketService.updateTicket as RequestHandler);

export default supportTicketRouter;
