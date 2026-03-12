import {
  connect,
  consumerOpts,
  JetStreamClient,
  JetStreamManager,
  JSONCodec,
  NatsConnection
} from "nats";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { OrderStatusEvent } from "../types/order";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const NAK_REDELIVERY_DELAY_MS = 5000;

class NatsService {
  private connection?: NatsConnection;
  private jetstream?: JetStreamClient;
  private manager?: JetStreamManager;
  private readonly codec = JSONCodec<OrderStatusEvent>();
  private consumerStarted = false;

  public async connectWithRetry(): Promise<void> {
    while (!this.connection) {
      try {
        await this.connect();
      } catch (error) {
        const message = error instanceof Error ? error.message : "erro desconhecido";
        logger.error(`[NATS] falha ao conectar: ${message}`);
        logger.warn("[NATS] nova tentativa em 3 segundos...");
        await sleep(3000);
      }
    }
  }

  private async connect(): Promise<void> {
    this.connection = await connect({
      servers: env.natsServers,
      name: "delivery-backend",
      maxReconnectAttempts: -1,
      reconnectTimeWait: 2000
    });

    this.jetstream = this.connection.jetstream();
    this.manager = await this.connection.jetstreamManager();

    logger.info("[NATS] conectado ao NATS");
    await this.ensureStream();
    this.monitorConnectionStatus();
    this.monitorClosedConnection();
  }

  private async ensureStream(): Promise<void> {
    const { manager } = this.getClients();

    try {
      await manager.streams.info(env.natsStream);
      logger.info(`[NATS] stream criado/verificado: ${env.natsStream}`);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      const maybeCode = (error as { code?: string }).code;
      const streamNotFound = maybeCode === "404" || message.includes("stream not found");

      if (!streamNotFound) {
        throw error;
      }
    }

    await manager.streams.add({
      name: env.natsStream,
      subjects: [env.natsSubject],
      description: "Eventos de status de pedidos da demo de delivery"
    });

    logger.info(`[NATS] stream criado/verificado: ${env.natsStream}`);
  }

  private monitorConnectionStatus(): void {
    if (!this.connection) {
      return;
    }

    void (async () => {
      for await (const status of this.connection!.status()) {
        const data =
          status.data === undefined
            ? ""
            : typeof status.data === "string"
              ? status.data
              : JSON.stringify(status.data);

        logger.info(`[NATS] status=${status.type}${data ? ` data=${data}` : ""}`);
      }
    })();
  }

  private monitorClosedConnection(): void {
    if (!this.connection) {
      return;
    }

    void this.connection.closed().then((error) => {
      if (error) {
        logger.error(`[NATS] conexao encerrada: ${error.message}`);
      } else {
        logger.warn("[NATS] conexao encerrada sem erro");
      }
    });
  }

  public async publishStatusEvent(event: OrderStatusEvent): Promise<void> {
    const { jetstream } = this.getClients();
    await jetstream.publish(env.natsSubject, this.codec.encode(event));
    logger.info(
      `[NATS] evento publicado | subject=${env.natsSubject} pedido=${event.pedidoId} status=${event.status}`
    );
  }

  public async startConsumer(
    onEvent: (event: OrderStatusEvent) => Promise<void> | void
  ): Promise<void> {
    const { jetstream } = this.getClients();

    if (this.consumerStarted) {
      return;
    }

    const options = consumerOpts();
    const deliverySubject = `delivery.events.${env.natsConsumer.replace(/[^A-Za-z0-9_.-]/g, "_")}`;

    options.durable(env.natsConsumer);
    options.deliverTo(deliverySubject);
    options.deliverNew();
    options.manualAck();
    options.ackExplicit();
    options.bindStream(env.natsStream);
    options.maxAckPending(500);

    const subscription = await jetstream.subscribe(env.natsSubject, options);
    this.consumerStarted = true;

    logger.info(`[NATS] consumer ativo: ${env.natsConsumer}`);

    void (async () => {
      for await (const message of subscription) {
        let event: OrderStatusEvent;

        try {
          event = this.codec.decode(message.data);
        } catch (error) {
          const errMessage = error instanceof Error ? error.message : "erro desconhecido";
          logger.error(`[NATS] payload invalido descartado: ${errMessage}`);
          message.ack();
          continue;
        }

        logger.info(
          `[NATS] evento consumido | pedido=${event.pedidoId} status=${event.status} seq=${message.seq}`
        );

        try {
          await onEvent(event);
          message.ack();
        } catch (error) {
          const errMessage = error instanceof Error ? error.message : "erro desconhecido";
          logger.warn(`[NATS] processamento falhou, evento sera reentregue: ${errMessage}`);

          try {
            message.nak(NAK_REDELIVERY_DELAY_MS);
          } catch (nakError) {
            const nakMessage =
              nakError instanceof Error ? nakError.message : "erro ao aplicar nak";
            logger.error(`[NATS] falha ao aplicar nak: ${nakMessage}`);
          }
        }
      }
    })();
  }

  public async close(): Promise<void> {
    if (!this.connection) {
      return;
    }

    await this.connection.drain();
    await this.connection.close();

    this.connection = undefined;
    this.jetstream = undefined;
    this.manager = undefined;
    this.consumerStarted = false;
  }

  private getClients(): {
    connection: NatsConnection;
    jetstream: JetStreamClient;
    manager: JetStreamManager;
  } {
    if (!this.connection || !this.jetstream || !this.manager) {
      throw new Error("NATS ainda nao foi inicializado");
    }

    return {
      connection: this.connection,
      jetstream: this.jetstream,
      manager: this.manager
    };
  }
}

export const natsService = new NatsService();
