type LogLevel = "INFO" | "WARN" | "ERROR";

const writeLog = (level: LogLevel, message: string, ...details: unknown[]) => {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level}]`;
  const values = details.length > 0 ? details : [];

  if (level === "ERROR") {
    console.error(prefix, message, ...values);
    return;
  }

  if (level === "WARN") {
    console.warn(prefix, message, ...values);
    return;
  }

  console.log(prefix, message, ...values);
};

export const logger = {
  info: (message: string, ...details: unknown[]) => writeLog("INFO", message, ...details),
  warn: (message: string, ...details: unknown[]) => writeLog("WARN", message, ...details),
  error: (message: string, ...details: unknown[]) => writeLog("ERROR", message, ...details)
};
