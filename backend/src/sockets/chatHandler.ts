// backend/src/sockets/chatHandler.ts
import { Server, Socket } from "socket.io";

interface UserMap {
    [userId: string]: string; // userId -> socket.id
}

const users: UserMap = {};

export default function chatHandler(io: Server, socket: Socket) {
    console.log(`🟢 New client connected: ${socket.id}`);

    // Register user when they connect
    socket.on("register", (userId: string) => {
        users[userId] = socket.id;
        console.log(`User registered: ${userId} -> ${socket.id}`);
    });

    // Handle sending a direct message
    socket.on("sendMessage", ({ senderId, receiverId, message }: { senderId: string; receiverId: string; message: string }) => {
        const chatMsg = {
            senderId,
            message,
            timestamp: new Date(),
        };

        const receiverSocketId = users[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("receiveMessage", chatMsg);
            // Optionally, emit back to sender to confirm sent
            socket.emit("receiveMessage", chatMsg);
        } else {
            console.log(`⚠️ Receiver ${receiverId} not connected`);
            socket.emit("errorMessage", { message: "User is not online" });
        }
    });

    // Handle disconnects
    socket.on("disconnect", () => {
        // Remove user from mapping
        for (const [userId, sockId] of Object.entries(users)) {
            if (sockId === socket.id) {
                delete users[userId];
                console.log(`User disconnected: ${userId} -> ${socket.id}`);
                break;
            }
        }
        console.log(`🔴 Client disconnected: ${socket.id}`);
    });
}
