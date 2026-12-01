import { errorHandler } from "../src/middleware/error.middleware";
import { AppError } from "../src/errors";

function mockResponse() {
  const res = {
    headersSent: false,
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(body: unknown) {
      this.body = body;
      return this;
    },
  };

  return res;
}

const req = { path: "/test", method: "GET" } as never;
const next = jest.fn();

beforeAll(() => {
  jest.spyOn(console, "error").mockImplementation(() => undefined);
});

afterAll(() => {
  jest.restoreAllMocks();
});

describe("errorHandler", () => {
  it("returns the status and message of an AppError", () => {
    const res = mockResponse();

    errorHandler(new AppError("Not found", 404), req, res as never, next);

    expect(res.statusCode).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: "Not found" });
  });

  it("hides internal details for unexpected 500 errors", () => {
    const res = mockResponse();

    errorHandler(
      new Error("database password leaked"),
      req,
      res as never,
      next,
    );

    expect(res.statusCode).toBe(500);
    expect(res.body).toMatchObject({
      success: false,
      error: "Internal server error",
    });
  });

  it("maps payload-too-large errors to 413", () => {
    const res = mockResponse();
    const error = Object.assign(new Error("too large"), { status: 413 });

    errorHandler(error, req, res as never, next);

    expect(res.statusCode).toBe(413);
    expect(res.body).toMatchObject({
      success: false,
      error: "Request body too large",
    });
  });

  it("maps Prisma unique-constraint errors to 409", () => {
    const res = mockResponse();
    const error = Object.assign(new Error("unique"), { code: "P2002" });

    errorHandler(error, req, res as never, next);

    expect(res.statusCode).toBe(409);
  });
});
