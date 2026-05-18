import express from "express";
import { createGenericRoutes } from "./utils/index.js";
import routes from "./index.js";
import swaggerUiExpress from "swagger-ui-express";
import { swaggerSpec } from "../services/swagger.js";

const BASE_PATH = "/api";

const appRouter = express.Router();


appRouter.use(`${BASE_PATH}/v1/docs`, swaggerUiExpress.serve, swaggerUiExpress.setup(swaggerSpec));

appRouter.get(`${BASE_PATH}/v1/ping`, async (req, res) => res.json({ pong: true }));

for (const routeConfig of routes) {
  const { model, path, customRouter, controllers, version = "v1" } = routeConfig;

  const router = customRouter ? customRouter(express.Router(), model) : express.Router();

  const { router: factoryRouter } = createGenericRoutes(model, controllers);
  router.use(factoryRouter);

  if (router) {
    appRouter.use(`${BASE_PATH}/${version}/${path}`, router);
  }
}

export default appRouter;
