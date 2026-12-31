import "dotenv/config";
import { object, z } from "zod";

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    PORT: z
        .coerce
        .number()
        .int()
        .min(1)
        .max(65535)
        .default(5000),

    CLIENT_URL: z.url().default("http://localhost:5173"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error("❌ Invalid environment configuration:");
    console.error(parsedEnv.error.flatten().fieldErrors);

    process.exit(1);
}

export const env = Object.freeze(parsedEnv.data);