import { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";

type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  method: string;
  url: string;
  ip: string;
  statusCode: number;
  duration: number;
  userAgent?: string;
  contentLength?: number;
  referrer?: string;
  requestId: string;
  body?: unknown;
  query?: unknown;
}

interface LoggerOptions {
  logToFile?: boolean;
  logDir?: string;
  logBody?: boolean;
  skipRoutes?: string[];
  prettyPrint?: boolean;
  colorize?: boolean;
}

const Colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  gray: "\x1b[90m",
} as const;

const generateRequestId = (): string =>
  Math.random().toString(36).substring(2, 10).toUpperCase();

const getStatusColor = (status: number): string => {
  if (status < 300) return Colors.green;
  if (status < 400) return Colors.cyan;
  if (status < 500) return Colors.yellow;
  return Colors.red;
};

const getMethodColor = (method: string): string => {
  const map: Record<string, string> = {
    GET: Colors.blue,
    POST: Colors.green,
    PUT: Colors.yellow,
    PATCH: Colors.magenta,
    DELETE: Colors.red,
  };
  return map[method] ?? Colors.white;
};

const getDurationColor = (ms: number): string => {
  if (ms < 100) return Colors.green;
  if (ms < 500) return Colors.yellow;
  return Colors.red;
};

const getStatusLevel = (status: number): LogLevel => {
  if (status < 400) return "INFO";
  if (status < 500) return "WARN";
  return "ERROR";
};

const writeToFile = (logDir: string, entry: LogEntry): void => {
  try {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    const date = new Date().toISOString().split("T")[0];
    const filePath = path.join(logDir, `${date}.log`);
    fs.appendFileSync(filePath, JSON.stringify(entry) + "\n", "utf8");
  } catch (err) {
    console.error("[Logger] Failed to write log to file:", err);
  }
};

const printLog = (entry: LogEntry, colorize: boolean): void => {
  const col = (key: keyof typeof Colors, str: string) =>
    colorize ? `${Colors[key]}${str}${Colors.reset}` : str;

  const reset = colorize ? Colors.reset : "";

  const statusStr = `${colorize ? getStatusColor(entry.statusCode) : ""}${entry.statusCode}${reset}`;
  const methodStr = `${colorize ? getMethodColor(entry.method) : ""}${entry.method.padEnd(7)}${reset}`;
  const durationStr = `${colorize ? getDurationColor(entry.duration) : ""}${entry.duration}ms${reset}`;

  const levelColors: Record<LogLevel, string> = {
    INFO: Colors.green,
    WARN: Colors.yellow,
    ERROR: Colors.red,
    DEBUG: Colors.cyan,
  };
  const levelStr = `${colorize ? levelColors[entry.level] : ""}[${entry.level.padEnd(5)}]${reset}`;

  console.log(
    [
      col("gray", `[${entry.timestamp}]`),
      levelStr,
      col("gray", `#${entry.requestId}`),
      methodStr,
      col("white", entry.url),
      "→",
      statusStr,
      col("dim", `(${durationStr})`),
      col("gray", `| IP: ${entry.ip}`),
    ].join(" ")
  );

  if (entry.level === "ERROR") {
    console.error(col("red", `  ⚠ Error response on ${entry.method} ${entry.url}`));
  }
};

export const createLogger = (options: LoggerOptions = {}) => {
  const {
    logToFile = false,
    logDir = "logs",
    logBody = false,
    skipRoutes = ["/health", "/ping", "/favicon.ico"],
    colorize = true,
  } = options;

  return (req: Request, res: Response, next: NextFunction): void => {
    if (skipRoutes.some((route) => req.originalUrl.startsWith(route))) {
      return next();
    }

    const start = Date.now();
    const requestId = generateRequestId();

    (req as Request & { requestId: string }).requestId = requestId;

    res.on("finish", () => {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: getStatusLevel(res.statusCode),
        requestId,
        method: req.method,
        url: req.originalUrl,
        ip: (req.headers["x-forwarded-for"] as string) ?? req.ip ?? "unknown",
        statusCode: res.statusCode,
        duration: Date.now() - start,
        userAgent: req.headers["user-agent"],
        referrer: req.headers["referer"],
        contentLength: parseInt(res.getHeader("content-length") as string) || 0,
        ...(logBody && req.body ? { body: req.body } : {}),
        ...(Object.keys(req.query).length ? { query: req.query } : {}),
      };

      printLog(entry, colorize);
      if (logToFile) writeToFile(logDir, entry);
    });

    next();
  };
};

export const logger = createLogger();