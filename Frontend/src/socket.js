import { io } from "socket.io-client";

export const socket = io(
  import.meta.env.VITE_BACKEND_URL,
  {
    withCredentials: true,
    //  autoConnect: true,
  }
);
console.log(import.meta.env.VITE_BACKEND_URL);