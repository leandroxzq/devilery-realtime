import { Request, Response } from "express";
import { currentUser } from "../mocks/currentUser";
import { notificationStore } from "../services/notificationStore";

class NotificationController {
  public getMyNotifications = (_req: Request, res: Response): void => {
    const notifications = notificationStore.getAllNotifications();
    const unreadCount = notificationStore.getUnreadCount();

    res.status(200).json({
      user: currentUser,
      unreadCount,
      notifications
    });
  };

  public markAsRead = (req: Request, res: Response): void => {
    const notificationId = req.params.id;
    const updated = notificationStore.markAsRead(notificationId);

    if (!updated) {
      res.status(404).json({ message: "Notificacao nao encontrada." });
      return;
    }

    res.status(200).json({
      notification: updated,
      unreadCount: notificationStore.getUnreadCount()
    });
  };

  public markAllAsRead = (_req: Request, res: Response): void => {
    const updatedCount = notificationStore.markAllAsRead();

    res.status(200).json({
      updatedCount,
      unreadCount: notificationStore.getUnreadCount()
    });
  };
}

export const notificationController = new NotificationController();
