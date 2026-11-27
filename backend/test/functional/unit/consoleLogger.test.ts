import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { EventEmitter } from "events";
import { logger } from "../../../src/utils/logger.js";
import { accessLogger } from "../../../src/middleware/accessLogMiddleware.js";
import { sanitizeData } from "../../../src/middleware/auditLogMiddleware.js";

describe("Functional Unit Test: Console JSON Logging (No File Storage)", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("1. logger menulis JSON single-line ke stdout/stderr tanpa membuat folder logs", () => {
    const stdoutLines: string[] = [];
    const stderrLines: string[] = [];

    mock.method(process.stdout, "write", (chunk: any) => {
      stdoutLines.push(String(chunk));
      return true;
    });
    mock.method(process.stderr, "write", (chunk: any) => {
      stderrLines.push(String(chunk));
      return true;
    });

    logger.info("Server booted", { port: 5000 });
    logger.error("Sample error", { code: 500 });

    assert.strictEqual(stdoutLines.length, 1);
    assert.strictEqual(stderrLines.length, 1);

    const infoParsed = JSON.parse(stdoutLines[0]);
    const errParsed = JSON.parse(stderrLines[0]);
    assert.strictEqual(infoParsed.log_type, "app");
    assert.strictEqual(infoParsed.service_name, "nexa-backend");
    assert.strictEqual(infoParsed.port, 5000);
    assert.strictEqual(errParsed.level, "error");
    assert.strictEqual(fs.existsSync(path.resolve(process.cwd(), "logs")), false);
  });

  it("2. accessLogger mencatat request HTTP ke console stdout dalam format JSON", () => {
    const stdoutLines: string[] = [];
    mock.method(process.stdout, "write", (chunk: any) => {
      stdoutLines.push(String(chunk));
      return true;
    });

    const middleware = accessLogger();
    const req: any = {
      method: "GET",
      originalUrl: "/api/products",
      headers: { "user-agent": "test-agent" },
      ip: "127.0.0.1",
      socket: { remoteAddress: "127.0.0.1" },
      httpVersion: "1.1",
    };
    const res: any = new EventEmitter();
    res.statusCode = 200;
    res.getHeader = () => "128";

    let nextCalled = false;
    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.strictEqual(nextCalled, true);
    res.emit("finish");

    assert.strictEqual(stdoutLines.length, 1);
    const parsed = JSON.parse(stdoutLines[0]);
    assert.strictEqual(parsed.log_type, "access");
    assert.strictEqual(parsed.method, "GET");
    assert.strictEqual(parsed.request_url, "/api/products");
    assert.strictEqual(parsed.status_code, 200);
    assert.strictEqual(parsed.content_length, 128);
  });

  it("3. sanitizeData menyensor field sensitif sebelum dikirim ke console audit log", () => {
    const cleaned = sanitizeData({
      email: "user@nexa.com",
      password: "Secret123!",
      nested: { token: "abc", ok: true },
    });

    assert.strictEqual(cleaned.email, "user@nexa.com");
    assert.strictEqual(cleaned.password, "[REDACTED]");
    assert.strictEqual(cleaned.nested.token, "[REDACTED]");
    assert.strictEqual(cleaned.nested.ok, true);
  });
});
