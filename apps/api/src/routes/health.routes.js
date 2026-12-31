import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Zentrix ERP API is running.",
        data: {
            status: "healthy",
            timestamp: new Date().toString(),
            environment: process.env.NODE_ENV || "development",
        },
    });
});

export default router;