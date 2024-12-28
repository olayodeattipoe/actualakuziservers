import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from 'date-fns';
import { Check, Clock, AlertCircle } from 'lucide-react';
import { useWebSocket } from './WebSocketContext';

const CompletedOrders = () => {
    const { sendMessage } = useWebSocket();
    const [loading, setLoading] = useState(true);
    const completedOrders = useSelector((state) => state.gl_variables.completedOrders);

    useEffect(() => {
        // Request completed orders through WebSocket
        sendMessage({
            type: "Get_Completed_Orders",
            Data: {}
        });
        setLoading(false);

        // Set up interval to refresh completed orders every 5 minutes
        const interval = setInterval(() => {
            sendMessage({
                type: "Get_Completed_Orders",
                Data: {}
            });
        }, 300000); // 5 minutes

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, [sendMessage]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-8 space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400" />
                <p className="text-sm text-gray-400">Loading completed orders...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-4 max-w-5xl">
            <div className="mb-4 bg-gray-800/50 rounded-lg p-4">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-400" />
                    Completed Orders
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                    Total: {completedOrders?.length || 0} orders completed
                </p>
            </div>

            {!completedOrders || completedOrders.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-gray-400">No completed orders found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3">
                    {completedOrders.map((order) => (
                        <Card
                            key={order.Data.uuid}
                            className="bg-gray-800/50 hover:bg-gray-800/70 transition-colors"
                        >
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-medium text-white">
                                            Order #{order.Data.user_id}
                                        </h3>
                                        <p className="text-sm text-gray-400">
                                            {order.Data.order_type}
                                        </p>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-400">
                                        <Clock className="w-4 h-4 mr-1" />
                                        {formatDistanceToNow(new Date(order.Data.timestamp), { addSuffix: true })}
                                    </div>
                                </div>
                                
                                <div className="mt-3 pt-3 border-t border-gray-700">
                                    <div className="text-sm text-gray-300">
                                        Items: {Object.values(order.Data.containers || {}).flat().length}
                                    </div>
                                    <div className="text-sm text-green-400 mt-1">
                                        Payment: {order.Data.payment_method}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CompletedOrders; 