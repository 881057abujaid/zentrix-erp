import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import {
    createServerLifecycle,
} from "../src/lifecycle/server-lifecycle.js";

describe("Server Lifecycle", () => {
    let app;
    let server;
    let mocks;
    let lifecycle;

    beforeEach(() => {
        server = {
            close: vi.fn((callback) => callback()),
        };

        app = {
            listen: vi.fn((port, callback) => {
                callback();
                return server;
            }),
        };

        mocks = {
            connectDatabase: vi.fn().mockResolvedValue(undefined),
            disconnectDatabase: vi.fn().mockResolvedValue(undefined),
            exit: vi.fn(),
            logger: {
                log: vi.fn(),
                error: vi.fn(),
            },
        };

        lifecycle = createServerLifecycle({
            app,
            port: 5000,
            environment: "test",
            connectDatabase: mocks.connectDatabase,
            disconnectDatabase: mocks.disconnectDatabase,
            logger: mocks.logger,
            exit: mocks.exit,
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should connect to database before starting HTTP server", async () => {
        await lifecycle.start();

        expect(mocks.connectDatabase).toHaveBeenCalledOnce();
        expect(app.listen).toHaveBeenCalledWith(
            5000,
            expect.any(Function),
        );
    });

    it("should not start HTTP server when database connection fails", async () => {
        const error = new Error("Database connection failed");

        mocks.connectDatabase.mockRejectedValue(error);

        await expect(lifecycle.start()).rejects.toBe(error);

        expect(app.listen).not.toHaveBeenCalled();
    });

    it("should close HTTP server and disconnect database during shutdown", async () => {
        await lifecycle.start();

        await lifecycle.shutdown("SIGINT");

        expect(server.close).toHaveBeenCalledOnce();
        expect(mocks.disconnectDatabase).toHaveBeenCalledOnce();
        expect(mocks.exit).toHaveBeenCalledWith(0);
    });

    it("should disconnect database when shutdown occurs during startup", async () => {
        let resolveConnection;

        mocks.connectDatabase.mockImplementation(
            () => new Promise((resolve) => {
                resolveConnection = resolve;
            }),
        );

        const startup = lifecycle.start();

        const shutdown = lifecycle.shutdown("SIGINT");

        resolveConnection();

        await startup;
        await shutdown;

        expect(app.listen).not.toHaveBeenCalled();
        expect(mocks.disconnectDatabase).toHaveBeenCalledOnce();
        expect(mocks.exit).toHaveBeenCalledWith(0);
    });

    it("should prevent duplicate shutdown operations", async () => {
        await lifecycle.start();

        const firstShutdown = lifecycle.shutdown("SIGINT");
        const secondShutdown = lifecycle.shutdown("SIGTERM");

        expect(firstShutdown).toBe(secondShutdown);

        await firstShutdown;

        expect(server.close).toHaveBeenCalledOnce();
        expect(mocks.disconnectDatabase).toHaveBeenCalledOnce();
        expect(mocks.exit).toHaveBeenCalledOnce();
    });

    it("should exit with failure when HTTP server close fails", async () => {
        const error = new Error("HTTP server close failed");

        server.close.mockImplementation((callback) => {
            callback(error);
        });

        await lifecycle.start();

        await lifecycle.shutdown("SIGINT");

        expect(mocks.disconnectDatabase).not.toHaveBeenCalled();
        expect(mocks.logger.error).toHaveBeenCalledWith(
            "Application shutdown failed.",
        );
        expect(mocks.exit).toHaveBeenCalledWith(1);
    });

    it("should exit with failure when database disconnection fails", async () => {
        const error = new Error("Database disconnection failed");

        mocks.disconnectDatabase.mockRejectedValue(error);

        await lifecycle.start();

        await lifecycle.shutdown("SIGINT");

        expect(server.close).toHaveBeenCalledOnce();
        expect(mocks.logger.error).toHaveBeenCalledWith(
            "Application shutdown failed.",
        );
        expect(mocks.exit).toHaveBeenCalledWith(1);
    });
});