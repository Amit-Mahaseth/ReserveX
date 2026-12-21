import { describe, expect, test } from "@jest/globals";
process.env.EMAIL_USER = "notifications@example.com";
process.env.GOOGLE_CLIENT_ID = "test-client-id";
process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
process.env.GOOGLE_REFRESH_TOKEN = "test-refresh-token";
process.env.PORT = "3003";
process.env.RABBITMQ_URI = "amqp://unit-test.invalid";

const { default: config } = await import("../src/config/config.js");

describe("notification config", () => {
  test("loads email and server settings from the environment", () => {
    expect(config).toEqual({
      EMAIL_USER: "notifications@example.com",
      GOOGLE_CLIENT_ID: "test-client-id",
      GOOGLE_CLIENT_SECRET: "test-client-secret",
      GOOGLE_REFRESH_TOKEN: "test-refresh-token",
      PORT: "3003",
      RABBITMQ_URI: "amqp://unit-test.invalid",
    });
  });

  test("does not allow configuration values to be changed", () => {
    expect(Object.isFrozen(config)).toBe(true);
  });
});
