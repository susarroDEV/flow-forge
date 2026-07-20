import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    if (await isPermissionGranted()) return true;
    return (await requestPermission()) === "granted";
  } catch {
    return false;
  }
}

export async function notify(title: string, body?: string): Promise<void> {
  try {
    if (await isPermissionGranted()) {
      sendNotification({ title, body });
    }
  } catch {
    return;
  }
}
