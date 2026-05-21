import cors from "cors";
import express, { Application } from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimiter from "./core/middleware/rate-limiter.middleware";
import { requestLogger } from "./core/middleware/request-logger.middleware";
import { errorLogger } from "./core/middleware/error-logger.middleware";
import { envs } from "./common/configs/envs.config";
import { routes } from "./core/routes/root.route";
import { errorMiddleware } from "./core/middleware/error.middleware";
class App {
  private readonly app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
  }

  private initializeMiddlewares(): void {
    this.app.use(helmet());
    this.app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));

    this.app.use(rateLimiter);

    this.app.use((req, res, next) => {
      if (req.originalUrl === "/v1/webhook/stripe/payment") {
        next();
      } else {
        express.json()(req, res, next);
      }
    });

    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(cookieParser());

    this.app.use(
      cors({
        origin: [envs.CLIENT_APP_URL, envs.SERVER_APP_URL, "*"],
        credentials: true,
      }),
    );

    this.app.use(requestLogger);
  }

  private initializeRoutes(): void {
    this.app.get("/", (_, res) => {
      const now = new Date();

      res.status(200).json({
        message: "Upgence server is running",
        timestamp: now.toISOString(),
        date: now.toLocaleDateString("en-IN"),
        time: now.toLocaleTimeString("en-IN"),
      });
    });

    this.app.get("/health", (_, res) => {
      res.status(200).json({
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      });
    });

    routes.forEach((route) => {
      const fullPath = `/v1/${route.prefix}`;
      this.app.use(fullPath, route.route);
    });

    this.app.use(errorMiddleware);

    this.app.use(errorLogger);
  }

  public getApp(): Application {
    return this.app;
  }
}

export default App;
