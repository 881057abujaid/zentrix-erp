import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    connection: {
        name: "zentrix_erp",
        readyState: 0,
    },
}));

vi.mock("mongoose", () => ({
    default: {
        connect: mocks.connect,
        disconnect: mocks.disconnect,
        connection: mocks.connection,
    },
}));

vi.mock("../src/config/env.js", () => ({
    env: {
        MONGODB_URI: "mongodb://localhost:27017/zentrix_erp_test",
    },
}));

import {
    connectDatabase,
    disconnectDatabase,
} from "../src/config/database.js";

describe("Database Connection", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.connection.readyState = 0;
        mocks.connect.mockResolvedValue(undefined);
        mocks.disconnect.mockResolvedValue(undefined);

        vi.spyOn(console, "log").mockImplementation(() => { });
        vi.spyOn(console, "error").mockImplementation(() => { });
    });

    it("should connect to MongoDB successfully", async () => {
        await connectDatabase();

        expect(mocks.connect).toHaveBeenCalledWith(
            "mongodb://localhost:27017/zentrix_erp_test",
            {
                serverSelectionTimeoutMS: 10000,
            },
        );
    });

    it("should throw an error when connection fails", async () => {
        const error = new Error("Connection failed");

        mocks.connect.mockRejectedValue(error);

        await expect(connectDatabase()).rejects.toBe(error);

        expect(console.error).toHaveBeenCalledWith(
            "MongoDB connection failed.",
        );
    });

    it("should skip disconnection when already disconnected", async () => {
        mocks.connection.readyState = 0;

        await disconnectDatabase();

        expect(mocks.disconnect).not.toHaveBeenCalled();
    });

    it("should disconnect from MongoDB successfully", async () => {
        mocks.connection.readyState = 1;

        await disconnectDatabase();

        expect(mocks.disconnect).toHaveBeenCalledOnce();

        expect(console.log).toHaveBeenCalledWith(
            "MongoDB disconnected successfully.",
        );
    });

    it("should throw an error when disconnection fails", async () => {
        const error = new Error("Disconnection failed");

        mocks.connection.readyState = 1;
        mocks.disconnect.mockRejectedValue(error);

        await expect(disconnectDatabase()).rejects.toBe(error);

        expect(console.error).toHaveBeenCalledWith(
            "MongoDB disconnection failed.",
        );
    });
});
