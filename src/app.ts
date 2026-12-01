import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import customerRoutes from "./routes/customer.routes";
import petRoutes from "./routes/pet.routes";
import appointmentRoutes from "./routes/appointment.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { logRequest } from "./middleware/validation.middleware";
import { requireApiKey } from "./middleware/auth.middleware";
import { env } from "./config/env";
import { prisma } from "./database";
import { logger } from "./utils/logger";

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    this.app.disable("x-powered-by");

    // Only trust proxy headers when explicitly enabled; otherwise req.ip can
    // be spoofed and rate limiting becomes ineffective.
    if (env.trustProxy) {
      this.app.set("trust proxy", 1);
    }

    this.app.use(helmet());

    this.app.use(
      cors({
        origin: env.corsOrigins.length > 0 ? env.corsOrigins : false,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"],
      }),
    );

    this.app.use(compression());

    this.app.use(
      "/api",
      rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: env.rateLimitMax,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: {
          success: false,
          error: "Too many requests, please try again later.",
        },
      }),
    );

    this.app.use(logRequest);

    // Authenticate before parsing the body so unauthenticated requests do no
    // body-parsing work.
    this.app.use("/api", requireApiKey);

    this.app.use(express.json({ limit: env.jsonBodyLimit }));
  }

  private initializeRoutes(): void {
    this.app.get("/health", (_req: Request, res: Response) => {
      res.status(200).json({
        status: "OK",
        timestamp: new Date().toISOString(),
        service: "Vet Appointment API",
      });
    });

    this.app.get("/ready", async (_req: Request, res: Response) => {
      try {
        await prisma.$queryRaw`SELECT 1`;
        res.status(200).json({
          status: "READY",
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        logger.error("Readiness check failed:", error);
        res.status(503).json({
          status: "NOT_READY",
          timestamp: new Date().toISOString(),
        });
      }
    });

    this.app.use("/api/customers", customerRoutes);
    this.app.use("/api/pets", petRoutes);
    this.app.use("/api/appointments", appointmentRoutes);
  }

  private initializeErrorHandling(): void {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }
}

export default new App().app;
