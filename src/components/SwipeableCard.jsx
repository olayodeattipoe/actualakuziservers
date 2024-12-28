import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { setselectedcard, setcards } from '@/Reducer';
import { useWebSocket } from './WebSocketContext';
import { Card, CardContent } from "@/components/ui/card";

function SwipeableCard({ card, index, position, onSelect }) {
  const dispatch = useDispatch();
  const { sendMessage } = useWebSocket();
  const cards = useSelector((state) => state.gl_variables.cards);
  const selectedcard = useSelector((state) => state.gl_variables.selectedcard);
  const [isCompleting, setIsCompleting] = useState(false);

  if (!card?.Data?.containers) {
    console.log('Invalid card structure:', card);
    return null;
  }

  const orderData = card.Data;
  const isActive = selectedcard && selectedcard.uuid === orderData.uuid;

  const handleCardClick = useCallback((e) => {
    e.stopPropagation();
    dispatch(setselectedcard(orderData));
    if (typeof onSelect === 'function') {
      onSelect();
    }
  }, [dispatch, orderData, onSelect]);

  const handleComplete = useCallback(() => {
    setIsCompleting(true);
    try {
      if (navigator.vibrate) {
        navigator.vibrate(100);
      }
    } catch (error) {
      console.log('Haptic feedback not available');
    }

    sendMessage({ 
      type: "Completed_Order", 
      Data: orderData,
      completedAt: new Date().toISOString(),
      serverID: "SERVER_ID"
    });

    const timeoutId = setTimeout(() => {
      dispatch(setcards({
        type: "Order_Message_refresh",
        Data: cards.filter(c => c.Data.uuid !== orderData.uuid)
      }));
      setIsCompleting(false);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [dispatch, orderData, cards, sendMessage]);

  const handleDragEnd = useCallback((_, info) => {
    if (!info) return;
    
    try {
      if (info.offset?.x > 150) {
        handleComplete();
      }
    } catch (error) {
      console.error('Error in drag end handler:', error);
    }
  }, [handleComplete]);

  return (
    <motion.div
      initial={{ x: 0 }}
      whileDrag={{ scale: 1.05 }}
      drag="x"
      dragConstraints={{ left: 0, right: 200 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
    >
      <Card
        onClick={handleCardClick}
        className={`relative overflow-hidden transition-all duration-200 
                   transform cursor-pointer
                   ${isCompleting ? 'opacity-50' : 'opacity-100'}
                   ${isActive ? 'ring-2 ring-yellow-500 shadow-lg shadow-yellow-500/20' : ''}
                   hover:bg-gray-700/50`}
        style={{
          backgroundColor: '#1f2937',
        }}
      >
        <CardContent className="p-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className={`text-sm font-medium ${isActive ? 'text-yellow-400' : 'text-gray-300'}`}>
                #{position}
              </span>
              <span className="text-sm font-medium text-white">{orderData.name}</span>
            </div>
            <span className="text-xs text-gray-400">{orderData.order_type}</span>
          </div>
          <div className="mt-1">
            <span className="text-xs text-gray-400">ID: {orderData.user_id}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default React.memo(SwipeableCard);
