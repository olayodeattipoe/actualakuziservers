import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from 'date-fns';
import { Check, Clock, Loader2 } from 'lucide-react';
import { useWebSocket } from './WebSocketContext';
import { setselectedcard } from '../Reducer';
import OrderDetailSheet from './orderDetailSheet';

const LoadingCard = () => (
  <Card className="bg-gray-800/30 animate-pulse">
    <CardContent className="p-2">
      <div className="flex flex-col gap-2">
        <div className="h-4 bg-gray-700/50 rounded w-1/2"></div>
        <div className="h-3 bg-gray-700/50 rounded w-3/4"></div>
        <div className="h-3 bg-gray-700/50 rounded w-1/4"></div>
      </div>
    </CardContent>
  </Card>
);

const CompletedOrders = () => {
    const { sendMessage } = useWebSocket();
    const [loading, setLoading] = useState(true);
    const completedOrders = useSelector((state) => state.gl_variables.completedOrders);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const dispatch = useDispatch();

    useEffect(() => {
        sendMessage({
            type: "Get_Completed_Orders",
            Data: {}
        });
        setLoading(false);

        const interval = setInterval(() => {
            sendMessage({
                type: "Get_Completed_Orders",
                Data: {}
            });
        }, 300000);

        return () => clearInterval(interval);
    }, [sendMessage]);

    const handleCardClick = (order) => {
        dispatch(setselectedcard(order.Data));
        setIsSheetOpen(true);
    };

    if (loading) {
        return (
            <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-4 max-w-5xl">
                <div className="mb-4 bg-gray-800/50 rounded-lg p-3 animate-pulse">
                    <div className="h-6 bg-gray-700/50 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-700/50 rounded w-1/4 mt-2"></div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {[...Array(8)].map((_, i) => (
                        <LoadingCard key={i} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-4 max-w-5xl">
            <div className="mb-4 bg-gray-800/50 rounded-lg p-3">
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
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {completedOrders.map((order) => (
                        <Card
                            key={order.Data.uuid}
                            className="bg-gray-800/50 hover:bg-gray-800/70 transition-colors cursor-pointer"
                            onClick={() => handleCardClick(order)}
                        >
                            <CardContent className="p-2">
                                <div className="flex flex-col gap-1">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-sm font-medium text-white truncate">
                                            {order.Data.name || 'Anonymous'}
                                        </h3>
                                        <span className="text-xs text-gray-400">
                                            {order.Data.order_type}
                                        </span>
                                    </div>
                                    
                                    <p className="text-xs text-gray-400">
                                        ID: #{order.Data.user_id.slice(0, 6)}
                                    </p>
                                    
                                    <div className="flex items-center text-xs text-gray-400">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {formatDistanceToNow(new Date(order.Data.timestamp), { addSuffix: true })}
                                    </div>
                                    
                                    <div className="text-xs text-gray-300 mt-1">
                                        Items: {Object.values(order.Data.containers || {}).flat().length}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {isSheetOpen && <OrderDetailSheet close={() => setIsSheetOpen(false)} isCompleted={true} />}
        </div>
    );
};

export default CompletedOrders; 