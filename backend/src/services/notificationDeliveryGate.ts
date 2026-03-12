class NotificationDeliveryGate {
  private enabled = true;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(value: boolean): boolean {
    this.enabled = value;
    return this.enabled;
  }
}

export const notificationDeliveryGate = new NotificationDeliveryGate();
