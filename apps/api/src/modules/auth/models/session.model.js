import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

const sessionSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true,
            select: false,
        },

        familyId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null,
        },

        replacedBy: {
            type: Schema.Types.ObjectId,
            ref: "Session",
            default: null,
        },

        lastUsedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        strict: "throw",
    },
);

// Automatically delete expired sessions.
// Application logic must independently enforce expiration.
sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 },
);

sessionSchema.index({
    userId: 1,
    expiresAt: 1,
});

sessionSchema.index({
    familyId: 1,
    expiresAt: 1,
});

export const Session = models.Session || model("Session", sessionSchema);
