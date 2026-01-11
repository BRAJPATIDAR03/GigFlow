import { createContext, useEffect, useContext, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const { currentUser } = useAuth();
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        if (currentUser) {
            const newSocket = io("http://localhost:5000");
            setSocket(newSocket);

            newSocket.emit("join_user", currentUser.id);

            newSocket.on("notification", (data) => {
                toast((t) => (
                    <div onClick={() => toast.dismiss(t.id)}>
                        <p className="font-semibold">Gig Update!</p>
                        <p>{data.message}</p>
                    </div>
                ), { duration: 5000, icon: '🔔' });
            });

            return () => {
                newSocket.disconnect();
            };
        } else {
            if (socket) socket.disconnect();
            setSocket(null);
        }
    }, [currentUser]);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};
