"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useDispatch } from "react-redux";
import ApiServices from "@/data-access/api";
import { toast } from "sonner";

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_WEB_SERVER_URL?.replace("/v1", "") || "http://localhost:5030";
    
    const socketInstance = io(socketUrl, {
      path: "/socket.io",
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketInstance.on("connect", () => {
      setIsConnected(true);
      console.log("Connected to WebSocket server");
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
      console.log("Disconnected from WebSocket server");
    });

    // Listen to real-time assignment status changes
    socketInstance.on("assignment:status", (data: any) => {
      console.log("Received assignment:status update", data);
      
      // Auto-invalidate RTK Query cache
      dispatch(ApiServices.util.invalidateTags(["ASSIGNMENTS"]));
      
      if (data.status === "PROCESSING") {
        toast.info(`Creating questions for "${data.assignmentId}"...`);
      } else if (data.status === "COMPLETED") {
        toast.success(`AI generation complete for assignment!`);
      } else if (data.status === "FAILED") {
        toast.error(`Failed to generate questions: ${data.error || "Unknown error"}`);
      }
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [dispatch]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
