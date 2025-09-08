import { default as io, type Socket } from 'socket.io-client';
import { cacheMessage, addOfflineAction } from './indexdb';

interface MessageData {
  id: string;
  content: string;
  senderId: string;
  chatId: string;
  type: 'text' | 'image' | 'file';
  timestamp: number;
}

interface CallData {
  id: string;
  callerId: string;
  calleeId: string;
  type: 'video' | 'audio';
  sdp?: string;
  ice?: RTCIceCandidate;
}

var socket: ReturnType<typeof io> | null = null;
var reconnectAttempts = 0;
var maxReconnectAttempts = 5;

export var connectSocket = (userId: string): ReturnType<typeof io> => {
  return socket 
    ? socket
    : (() => {
        socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'ws://localhost:3001', {
          auth: { userId },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: maxReconnectAttempts,
          reconnectionDelay: 1000,
        });

        socket.on('connect', () => {
          console.log('Socket connected');
          reconnectAttempts = 0;
        });

        socket.on('disconnect', (reason) => {
          console.log('Socket disconnected:', reason);
        });

        socket.on('reconnect_attempt', (attempt) => {
          reconnectAttempts = attempt;
          console.log(`Reconnection attempt ${attempt}`);
        });

        socket.on('reconnect_failed', () => {
          console.log('Reconnection failed');
        });

        return socket;
      })();
};

export var disconnectSocket = (): void => {
  socket ? socket.disconnect() : null;
  socket = null;
};

export var sendMessage = (messageData: MessageData): Promise<boolean> => {
  return socket && socket.connected
    ? new Promise((resolve) => {
        socket!.emit('message', messageData, (ack: boolean) => {
          resolve(ack);
        });
      })
    : addOfflineAction(`msg-${messageData.id}`, 'sendMessage', messageData)
        .then(() => false);
};

export var onMessage = (callback: (message: MessageData) => void): void => {
  socket ? socket.on('message', (message: MessageData) => {
    cacheMessage(message.id, message).catch(() => {});
    callback(message);
  }) : null;
};

export var sendTyping = (chatId: string, isTyping: boolean): void => {
  socket && socket.connected ? socket.emit('typing', { chatId, isTyping }) : null;
};

export var onTyping = (callback: (data: { userId: string; chatId: string; isTyping: boolean }) => void): void => {
  socket ? socket.on('typing', callback) : null;
};

export var joinChat = (chatId: string): void => {
  socket && socket.connected ? socket.emit('join-chat', chatId) : null;
};

export var leaveChat = (chatId: string): void => {
  socket && socket.connected ? socket.emit('leave-chat', chatId) : null;
};

export var sendCallOffer = (callData: CallData): void => {
  socket && socket.connected ? socket.emit('call-offer', callData) : null;
};

export var sendCallAnswer = (callData: CallData): void => {
  socket && socket.connected ? socket.emit('call-answer', callData) : null;
};

export var sendIceCandidate = (callData: CallData): void => {
  socket && socket.connected ? socket.emit('ice-candidate', callData) : null;
};

export var onCallOffer = (callback: (callData: CallData) => void): void => {
  socket ? socket.on('call-offer', callback) : null;
};

export var onCallAnswer = (callback: (callData: CallData) => void): void => {
  socket ? socket.on('call-answer', callback) : null;
};

export var onIceCandidate = (callback: (callData: CallData) => void): void => {
  socket ? socket.on('ice-candidate', callback) : null;
};

export var getUserOnlineStatus = (userId: string): Promise<boolean> => {
  return socket && socket.connected
    ? new Promise((resolve) => {
        socket!.emit('get-user-status', userId, (isOnline: boolean) => {
          resolve(isOnline);
        });
      })
    : Promise.resolve(false);
};

export var onUserStatusChange = (callback: (data: { userId: string; isOnline: boolean }) => void): void => {
  socket ? socket.on('user-status-change', callback) : null;
};