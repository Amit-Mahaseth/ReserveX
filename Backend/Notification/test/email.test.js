import {
  afterEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
const sendMail = jest.fn();
const createTransport = jest.fn(() => ({ sendMail }));

jest.unstable_mockModule("nodemailer", () => ({
  default: { createTransport },
}));

process.env.EMAIL_USER = "notifications@example.com";
process.env.GOOGLE_CLIENT_ID = "test-client-id";
process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
process.env.GOOGLE_REFRESH_TOKEN = "test-refresh-token";
process.env.PORT = "3003";

const { default: sendEmail } = await import("../src/utils/email.js");

describe("sendEmail", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  test("sends an email and returns the transport response", async () => {
    const response = { messageId: "test-message-id" };
    sendMail.mockResolvedValue(response);
    jest.spyOn(console, "log").mockImplementation(() => {});

    expect(createTransport).toHaveBeenCalledWith({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: "notifications@example.com",
        clientId: "test-client-id",
        clientSecret: "test-client-secret",
        refreshToken: "test-refresh-token",
      },
    });

    await expect(
      sendEmail(
        "recipient@example.com",
        "Reservation update",
        "Your reservation is confirmed.",
        "<p>Your reservation is confirmed.</p>",
      ),
    ).resolves.toBe(response);

    expect(sendMail).toHaveBeenCalledWith({
      from: '"ReserveX" <notifications@example.com>',
      to: "recipient@example.com",
      subject: "Reservation update",
      text: "Your reservation is confirmed.",
      html: "<p>Your reservation is confirmed.</p>",
    });
  });

  test("logs and rethrows transport errors", async () => {
    const error = new Error("SMTP unavailable");
    sendMail.mockRejectedValue(error);
    jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      sendEmail("recipient@example.com", "Subject", "Text", "<p>Text</p>"),
    ).rejects.toBe(error);

    expect(console.error).toHaveBeenCalledWith("Error sending email:", error);
  });
});
