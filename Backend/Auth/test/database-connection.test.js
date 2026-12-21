import { describe, expect, jest, test } from "@jest/globals";

process.env.MONGO_URI = "mongodb://unit-test.invalid/reservex";

const connect = jest.fn();
jest.unstable_mockModule("mongoose", () => ({
  default: { connect },
}));

const { default: ConnectToDb } = await import("../src/Db/Db.js");

describe("ConnectToDb", () => {
  test("connects using the configured MongoDB URI", async () => {
    connect.mockResolvedValue(undefined);
    jest.spyOn(console, "log").mockImplementation(() => {});

    await ConnectToDb();

    expect(connect).toHaveBeenCalledWith(
      "mongodb://unit-test.invalid/reservex",
    );
  });

  test("logs and rethrows database connection errors", async () => {
    const error = new Error("connection failed");
    connect.mockRejectedValue(error);
    jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(ConnectToDb()).rejects.toBe(error);
    expect(console.error).toHaveBeenCalledWith(
      "Database connection error:",
      "connection failed",
    );
  });
});
