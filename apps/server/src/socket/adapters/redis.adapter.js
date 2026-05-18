import { createAdapter } from "@socket.io/redis-adapter";
import { createClient } from "redis";
import { logger } from "../../utils/index.js";

export const loadRedisAdapter = async io => {
  try {
    const url = process.env.REDIS_URL;

    if (!url) {
      logger.error("⚠️ Redis adapter skipped (REDIS_URL missing).");
      return;
    }

    const pub = createClient({ url });
    const sub = pub.duplicate();

    await pub.connect();
    await sub.connect();

    io.adapter(createAdapter(pub, sub));

    logger.log("🚀 Redis Adapter enabled for Socket.IO");
  } catch (err) {
    logger.error("❌ Redis adapter failed:", err);
  }
};
