import { Server } from "socket.io";
import http from "http";
import * as cookie from "cookie";
import { envs } from "../configs/envs.config";
import { redisPub, redisSub } from "../configs/redis.config";
import { logger } from "../utils/logs/logger";
import { RedisPubSub } from "../helper/redis.pub.sub";
import { db } from "@/core/database/mongodb";

type AppEventPayload = {
  type: string;
  userId: string;
  payload: any;
};

export let socketService: SocketService | null = null;

export class SocketService {
  private io: Server;
  private pubsub: RedisPubSub;

  constructor(server: http.Server) {
    this.io = new Server(server, {
      path: "/socket.io",
      cors: {
        origin: [envs.CLIENT_APP_URL || "http://localhost:3000", "*"],
        credentials: true,
      },
      maxHttpBufferSize: 1e8,
    });

    this.pubsub = new RedisPubSub(redisPub, redisSub);
    socketService = this;
  }

  init() {
    this.registerAuthMiddleware();
    this.setupSocketListeners();
    this.setupRedisListeners();
  }

  private registerAuthMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        const rawCookie = socket.handshake.headers.cookie;
        let userId = socket.handshake.query.userId as string;

        // If no query userId, try parsing from cookie
        if (!userId && rawCookie) {
          const cookies = cookie.parse(rawCookie);
          const accessToken = cookies["access_token"];
          if (accessToken) {
            // For real JWT, decode here. For this assessment, we map to teacher.
            userId = accessToken;
          }
        }

        // Fallback: If no userId, fetch or create default teacher
        if (!userId) {
          let teacher = await db.user.findFirst({
            where: { email: "john.doe@veda.ai" },
          });
          if (!teacher) {
            teacher = await db.user.create({
              data: {
                email: "john.doe@veda.ai",
                name: "John Doe",
                avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
                role: "TEACHER",
              },
            });
          }
          userId = teacher.id;
        }

        socket.data.userId = userId;
        next();
      } catch (err) {
        logger.error("Socket authentication error", err);
        next(new Error("Unauthorized"));
      }
    });
  }

  private setupSocketListeners() {
    this.io.on("connection", (socket) => {
      const userId = socket.data.userId;

      socket.join(userId);
      logger.info(`👤 User ${userId} connected via Socket`);

      socket.on("disconnect", () => {
        logger.info(`❌ User ${userId} disconnected from Socket`);
      });
    });
  }

  // Listen to Redis events and forward them to the appropriate users via Socket.IO
  private setupRedisListeners() {
    this.pubsub.subscribe("app:events", (event: AppEventPayload) => {
      const { type, userId, payload } = event;
      if (!userId || !type) return;

      this.io.to(userId).emit(type, payload);
    });
  }

  async publish(
    eventType: string,
    payload: { [key: string]: any },
  ) {
    await this.pubsub.publish("app:events", {
      type: eventType,
      userId: payload.userId,
      payload,
    });
  }
}
