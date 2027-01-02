import "dotenv/config";
import { z } from "zod";

export const envSchema = z
    .object({
        NODE_ENV: z
            .enum(["development", "production", "test"])
            .default("development"),

        PORT: z.coerce
            .number()
            .int()
            .min(1)
            .max(65535)
            .default(5000),

        CLIENT_URL: z
            .url()
            .refine(
                (value) => {
                    const protocol = new URL(value).protocol;

                    return (
                        protocol === "http:" ||
                        protocol === "https:"
                    );
                },
                "CLIENT_URL must use HTTP or HTTPS.",
            )
            .optional(),

        MONGODB_URI: z
            .string()
            .min(1, "MongoDB connection string is required.")
            .refine(
                (value) => {
                    try {
                        const url = new URL(value);

                        return (
                            [
                                "mongodb:",
                                "mongodb+srv:",
                            ].includes(url.protocol) &&
                            Boolean(url.hostname)
                        );
                    } catch {
                        return false;
                    }
                },
                "A valid MongoDB connection URI is required.",
            ),

        JWT_ACCESS_TOKEN_SECRET: z
            .string()
            .min(64, "JWT secret must contain at least 64 hexadecimal characters.")
            .regex(
                /^[a-fA-F0-9]+$/,
                "JWT secret must be valid hexadecimal string."
            ),

        JWT_ACCESS_TOKEN_ISSUER: z
            .string()
            .min(1)
            .default("zentrix-erp"),

        JWT_ACCESS_TOKEN_AUDIENCE: z
            .string()
            .min(1)
            .default("zentrix-erp-api"),

        JWT_ACCESS_TOKEN_EXPIRES_IN: z
            .string()
            .regex(/^[1-9]\d*[smhd]$/, "Invalid JWT expiration format.")
            .default("10m"),
    })
    .superRefine((data, context) => {
        if (
            data.NODE_ENV === "production" &&
            !data.CLIENT_URL
        ) {
            context.addIssue({
                code: "custom",
                path: ["CLIENT_URL"],
                message: "CLIENT_URL is required in production.",
            });
        }
    })
    .transform((data) => ({
        ...data,

        CLIENT_URL:
            data.CLIENT_URL ??
            "http://localhost:5173",
    }));

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error("Invalid environment configuration:");
    console.error(parsedEnv.error.flatten().fieldErrors);

    process.exit(1);
}

export const env = Object.freeze(parsedEnv.data);
