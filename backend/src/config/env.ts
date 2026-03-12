import dotenv from "dotenv";

dotenv.config();

const getEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;

  if (value === undefined) {
    throw new Error(`Variavel de ambiente obrigatoria ausente: ${key}`);
  }

  return value;
};

const toNumber = (value: string, fallback: number): number => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const env = {
  nodeEnv: getEnv("NODE_ENV", "development"),
  port: toNumber(getEnv("PORT", "4000"), 4000),
  frontendUrl: getEnv("FRONTEND_URL", "http://localhost:3000"),
  natsServers: getEnv("NATS_SERVERS", "nats://localhost:4222")
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean),
  natsStream: getEnv("NATS_STREAM", "DELIVERY_STREAM"),
  natsSubject: getEnv("NATS_SUBJECT", "pedidos.status"),
  natsConsumer: getEnv("NATS_CONSUMER", "delivery-status-consumer")
};
