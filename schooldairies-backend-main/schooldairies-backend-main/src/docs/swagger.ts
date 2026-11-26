import { Express } from "express";
import swaggerUI from "swagger-ui-express";
import swaggerDocument from "./index";
import { BRAND } from "../../lib/constants/brand";

export const setupSwagger = (app: Express) => {
  app.use(
    "/api/docs",
    swaggerUI.serve,
    swaggerUI.setup(swaggerDocument, {
      customSiteTitle: `${BRAND.apiTitle} Documentation`,
      customCss: `.swagger-ui .topbar { background-color: #1a365d; } .swagger-ui .topbar .download-url-wrapper { display: none; }`,
    })
  );
};
