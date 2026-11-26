import { initializeApp, cert, applicationDefault, getApps } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import fs from "fs";
import path from "path";
import webpush from "web-push";

const initializeFirebase = () => {
  if (getApps().length > 0) {
    return;
  }

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (serviceAccountPath && fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    initializeApp({
      credential: cert(serviceAccount),
    });
    return;
  }

  const localPath = path.join(process.cwd(), "firebase-service-account.json");
  if (fs.existsSync(localPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(localPath, "utf8"));
    initializeApp({
      credential: cert(serviceAccount),
    });
    return;
  }

  initializeApp({
    credential: applicationDefault(),
  });
};

const configureWebPush = () => {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (publicKey && privateKey) {
    webpush.setVapidDetails(
      "mailto:support@schooldairies.com",
      publicKey,
      privateKey
    );
  }
};

export const sendPushNotification = async (payload: {
  token?: string;
  tokens?: string[];
  topic?: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}) => {
  initializeFirebase();

  const message: any = {
    notification: {
      title: payload.title,
      body: payload.body,
    },
    data: payload.data || {},
    android: {
      priority: "high",
      notification: {
        channelId: "default",
        priority: "high",
        defaultSound: true,
        defaultVibrateTimings: true,
      },
    },
    apns: {
      payload: {
        aps: {
          sound: "default",
        },
      },
    },
    webpush: {
      notification: {
        title: payload.title,
        body: payload.body,
      },
    },
  };

  const messaging = getMessaging();

  if (payload.token) {
    try {
      const parsed = JSON.parse(payload.token);
      if (parsed && parsed.endpoint) {
        configureWebPush();
        await webpush.sendNotification(parsed, JSON.stringify({
          notification: {
            title: payload.title,
            body: payload.body,
            icon: "/logo.png",
          },
          data: payload.data
        }));
        return;
      }
    } catch (e) {
      // not a json subscription, proceed to firebase send
    }

    message.token = payload.token;
    return messaging.send(message);
  } else if (payload.tokens && payload.tokens.length > 0) {
    configureWebPush();
    const firebaseTokens: string[] = [];
    const webPushPromises: Promise<any>[] = [];

    for (const t of payload.tokens) {
      try {
        const parsed = JSON.parse(t);
        if (parsed && parsed.endpoint) {
          webPushPromises.push(
            webpush.sendNotification(parsed, JSON.stringify({
              notification: {
                title: payload.title,
                body: payload.body,
                icon: "/logo.png"
              },
              data: payload.data
            })).catch(err => console.error("WebPush send failed for token:", err.message))
          );
          continue;
        }
      } catch (e) {
        // not a json subscription, treat as firebase token
      }
      firebaseTokens.push(t);
    }

    if (webPushPromises.length > 0) {
      await Promise.all(webPushPromises);
    }

    if (firebaseTokens.length > 0) {
      const multicastMessage = {
        ...message,
        tokens: firebaseTokens,
      };
      return messaging.sendEachForMulticast(multicastMessage);
    }
    return;
  } else if (payload.topic) {
    message.topic = payload.topic;
    return messaging.send(message);
  }
};
