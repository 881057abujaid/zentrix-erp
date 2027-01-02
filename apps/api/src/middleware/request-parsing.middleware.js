import express from "express";
import cookieParser from "cookie-parser";

export const requestParsingMiddleware = [
    express.json({
        limit: "1mb",
        strict: true,
    }),

    express.urlencoded({
        extended: true,
        limit: "1mb",
        parameterLimit: 100,
        depth: 5,
    }),

    cookieParser(),
];
