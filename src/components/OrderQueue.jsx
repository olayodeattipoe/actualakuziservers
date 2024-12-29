import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import SwipeableCard from './SwipeableCard';
import OrderDetailSheet from './orderDetailSheet';

function OrderQueue() {
  const orders = useSelector(state => state.gl_variables.cards);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  
  return (
    <div className="grid gap-4 p-4">
      {/* Active Orders */}
      <div className="text-xl font-bold text-white mb-2">
        Active Orders ({orders.length})
      </div>
      
      {orders.map((order, index) => (
        <SwipeableCard
          key={order.Data.uuid}
          card={order}
          index={index}
          position={index + 1}
          onSelect={() => setIsSheetOpen(true)}
        />
      ))}

      {isSheetOpen && <OrderDetailSheet close={() => setIsSheetOpen(false)} />}
    </div>
  );
}

export default OrderQueue; 