import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setisLoggedIn, setUserData, setcards, setCompletedOrders } from '../Reducer';

const WebSocketContext = createContext();

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
    const isLoggedIn = useSelector((state) => state.gl_variables.isLoggedIn);
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [showReconnect, setShowReconnect] = useState(false);
    const dispatch = useDispatch();

    const sendMessage = useCallback((message) => {
        if (socket && socket.readyState === WebSocket.OPEN) {
            try {
                socket.send(JSON.stringify(message));
            } catch (error) {
                console.error('Error sending message:', error);
            }
        } else {
            console.warn('WebSocket is not connected');
        }
    }, [socket]);

    const checkSession = async () => {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            dispatch(setisLoggedIn(false));
            dispatch(setUserData(null));
            return;
        }

        try {
            const response = await fetch('https://orders-management-control-centre-l52z5.ondigitalocean.app/servers/verify_session/', {
            //const response = await fetch('http://10.132.199.96:8002/servers/verify_session/', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                dispatch(setisLoggedIn(true));
                dispatch(setUserData(data.user));
            } else {
                // Token refresh logic...
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                dispatch(setisLoggedIn(false));
                dispatch(setUserData(null));
            }
        } catch (error) {
            console.error('Session check error:', error);
            dispatch(setisLoggedIn(false));
            dispatch(setUserData(null));
        }
    };

    const handleMessage = useCallback((event) => {
        try {
            const parsedData = JSON.parse(event.data);
            const messageContent = parsedData.message;
            
            if (messageContent && messageContent.type) {
                switch (messageContent.type) {
                    case "Get_Completed_Orders":
                        console.log('Received completed orders:', messageContent.Data);
                        const formattedCompletedOrders = Array.isArray(messageContent.Data) 
                            ? messageContent.Data 
                            : [messageContent.Data];
                        dispatch(setCompletedOrders(formattedCompletedOrders));
                        break;

                    case "Order_Message_refresh":
                        console.log('Processing refresh data:', messageContent.Data);
                        if (!messageContent.Data) {
                            console.error('Refresh data is null or undefined');
                            break;
                        }
                        const normalizedRefreshData = messageContent.Data.map(order => ({
                            ...order,
                            containers: order.containers 
                                ? (Array.isArray(order.containers) 
                                    ? order.containers 
                                    : Object.values(order.containers || {}))
                                : []
                        }));
                        dispatch(setcards({
                            type: "Order_Message_refresh",
                            Data: normalizedRefreshData
                        }));
                        break;
                        
                    case "Order_Message":
                        console.log('Processing new order:', messageContent.Data);
                        const containers = messageContent.Data?.containers;
                        const normalizedData = {
                            ...messageContent.Data,
                            containers: containers
                                ? (Array.isArray(containers) 
                                    ? containers 
                                    : Object.values(containers || {}))
                                : []
                        };
                        setTimeout(() => {
                            dispatch(setcards({
                                type: "Order_Message",
                                Data: normalizedData
                            }));
                        }, 100);
                        break;
                }
            }
        } catch (error) {
            console.error('Error processing WebSocket message:', error);
        }
    }, [dispatch]);

    const handleReconnect = useCallback(() => {
        window.location.reload();
    }, []);

    useEffect(() => {
        if (isLoggedIn) {
            const accessToken = localStorage.getItem('accessToken');
            if (!accessToken) {
                console.log('No access token found');
                return;
            }

            console.log('Attempting to connect to WebSocket...');
            const wsUrl = `wss://orders-management-control-centre-l52z5.ondigitalocean.app/ws/socket-server/Server/?token=${accessToken}`;
            //const wsUrl = `ws://10.132.199.96:8002/ws/socket-server/Server/?token=${accessToken}`;
            console.log('WebSocket URL:', wsUrl);
            
            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log('WebSocket connection established');
                setIsConnected(true);
            };

            ws.onclose = (event) => {
                console.log('WebSocket closed with code:', event.code);
                console.log('Close reason:', event.reason);
                setIsConnected(false);
                setShowReconnect(true);
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };

            ws.onmessage = handleMessage;

            setSocket(ws);

            return () => {
                if (ws) {
                    console.log('Cleaning up WebSocket connection');
                    ws.close();
                }
            };
        }
    }, [isLoggedIn, handleMessage]);

    const value = {
        socket,
        isConnected,
        checkSession,
        sendMessage,
        showReconnect,
        handleReconnect
    };

    return (
        <WebSocketContext.Provider value={value}>
            {children}
            {showReconnect && (
                <div className="fixed bottom-4 right-4 z-50">
                    <div className="bg-red-500/90 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3">
                        <div className="flex-1">
                            <p className="font-medium">Connection Lost</p>
                            <p className="text-sm text-red-100">Click to refresh and resume receiving orders</p>
                        </div>
                        <button
                            onClick={handleReconnect}
                            className="bg-white text-red-500 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50 transition-colors"
                        >
                            Reconnect
                        </button>
                    </div>
                </div>
            )}
        </WebSocketContext.Provider>
    );
};
