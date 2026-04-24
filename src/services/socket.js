import { io } from 'socket.io-client';
const URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;
let socket = null;

export const initSocket = (token) => {
  if (socket?.connected) return socket;
  socket = io(URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};


