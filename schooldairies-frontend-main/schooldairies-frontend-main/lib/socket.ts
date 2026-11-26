/**
 * WebSocket Client Configuration
 * Socket.io client for real-time features
 */

import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationStore } from '@/stores/notification.store';

const SOCKET_URL = typeof process !== 'undefined'
  ? (process.env.NEXT_PUBLIC_SOCKET_URL || '')
  : '';

let socket: Socket | null = null;
let connectionWarned = false;

/**
 * Initialize socket connection.
 * Only connects when NEXT_PUBLIC_SOCKET_URL is explicitly configured.
 * Returns null if no backend URL is set (safe no-op for frontend-only mode).
 */
export function initSocket(): Socket | null {
  if (socket?.connected) {
    return socket;
  }

  // Don't attempt connection if no backend URL is configured
  if (!SOCKET_URL) {
    if (!connectionWarned) {
      console.info(
        '🔌 Socket: No NEXT_PUBLIC_SOCKET_URL configured — running in offline mode. ' +
        'Real-time features will be unavailable.'
      );
      connectionWarned = true;
    }
    return null;
  }

  const token = useAuthStore.getState().accessToken;
  const user = useAuthStore.getState().user;

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 3,
    reconnectionDelay: 2000,
    timeout: 8000,
  });

  // Connection events
  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket?.id);
    connectionWarned = false;

    // Join user-specific room
    if (user?.id) {
      socket?.emit('join', { userId: user.id, schoolId: user.schoolId });
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 Socket disconnected');
  });

  socket.on('connect_error', (error) => {
    if (!connectionWarned) {
      console.warn(
        '🔌 Socket: Could not reach backend at %s (%s). Real-time features unavailable.',
        SOCKET_URL,
        error.message
      );
      connectionWarned = true;
    }
  });

  // Global notification handler
  socket.on('notification:new', (notification) => {
    useNotificationStore.getState().addNotification(notification);
  });

  // Real-time updates
  socket.on('dashboard:stats_update', (stats) => {
    console.log('📊 Dashboard stats updated:', stats);
  });

  socket.on('attendance:confirmed', (data) => {
    console.log('✅ Attendance confirmed:', data);
  });

  socket.on('fee:payment_received', (data) => {
    console.log('💰 Fee payment received:', data);
    useNotificationStore.getState().addNotification({
      userId: user?.id || '',
      type: 'general',
      title: 'Payment Received',
      body: `Payment of ₹${data.amount} received for ${data.studentName}`,
      priority: 'medium',
      isRead: false,
    });
  });

  socket.on('announcement:broadcast', (data) => {
    console.log('📢 Announcement:', data);
    useNotificationStore.getState().addNotification({
      userId: user?.id || '',
      type: 'general',
      title: 'New Announcement',
      body: data.message,
      priority: 'high',
      isRead: false,
    });
  });

  return socket;
}

/**
 * Get socket instance
 */
export function getSocket(): Socket | null {
  return socket;
}

/**
 * Disconnect socket
 */
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Emit event to server
 */
export function emitEvent(event: string, data: any): void {
  if (socket?.connected) {
    socket.emit(event, data);
  } else {
    console.warn('Socket not connected. Event not emitted:', event);
  }
}

/**
 * Subscribe to event
 */
export function onEvent(event: string, callback: (data: any) => void): () => void {
  if (!socket) {
    console.warn('Socket not initialized');
    return () => {};
  }

  socket.on(event, callback);

  // Return unsubscribe function
  return () => {
    socket?.off(event, callback);
  };
}
