import { logger } from "../src/utils/logger";

describe("logger", () => {
  beforeEach(() => {
    process.env.LOG_LEVEL = "info";
    jest.spyOn(console, "log").mockImplementation(() => undefined);
    jest.spyOn(console, "debug").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("redacts sensitive fields from metadata", () => {
    logger.info("customer", {
      email: "jan@example.com",
      phone: "+48123456789",
      nested: { name: "Jan", token: "secret-token" },
    });

    const output = JSON.stringify((console.log as jest.Mock).mock.calls);

    expect(output).not.toContain("jan@example.com");
    expect(output).not.toContain("+48123456789");
    expect(output).not.toContain("secret-token");
    expect(output).toContain("[REDACTED]");
    expect(output).toContain("Jan");
  });

  it("suppresses messages below the configured level", () => {
    process.env.LOG_LEVEL = "warn";

    logger.info("hidden message");

    expect(console.log).not.toHaveBeenCalled();
  });

  it("emits debug messages only at the debug level", () => {
    logger.debug("hidden debug");
    expect(console.debug).not.toHaveBeenCalled();

    process.env.LOG_LEVEL = "debug";
    logger.debug("visible debug");
    expect(console.debug).toHaveBeenCalled();
  });
});
