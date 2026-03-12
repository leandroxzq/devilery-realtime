import { Request, Response } from "express";
import { notificationDeliveryGate } from "../services/notificationDeliveryGate";

class DebugController {
  public getNotificationDeliveryStatus = (_req: Request, res: Response): void => {
    res.status(200).json({
      enabled: notificationDeliveryGate.isEnabled()
    });
  };

  public setNotificationDeliveryStatus = (req: Request, res: Response): void => {
    const { enabled } = req.body as { enabled?: unknown };

    if (typeof enabled !== "boolean") {
      res.status(400).json({
        message: "Envie { \"enabled\": true|false }."
      });
      return;
    }

    const current = notificationDeliveryGate.setEnabled(enabled);

    res.status(200).json({
      enabled: current
    });
  };
}

export const debugController = new DebugController();
