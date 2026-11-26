import { RequestHandler, Router } from "express";
import noticeService from "./noticeService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { createNoticeValidation, updateNoticeValidation } from "./noticeValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const noticeRouter = Router();

noticeRouter.use(verifyToken(), tenantExtractor());

noticeRouter.route("/")
  .post(
    validate(createNoticeValidation),
    noticeService.createNotice as RequestHandler
  )
  .get(noticeService.getAllNotices as RequestHandler);

noticeRouter.route("/:id")
  .get(noticeService.getNotice as RequestHandler)
  .patch(
    validate(updateNoticeValidation),
    noticeService.updateNotice as RequestHandler
  )
  .delete(noticeService.deleteNotice as RequestHandler);

export default noticeRouter;
