import React from 'react';
import { useSelector } from 'react-redux';
import { X, MapPin, Circle } from 'lucide-react';
import { Sheet, SheetContent } from '@/components/ui/sheet';

const OrderDetailSheet = ({ close, isCompleted = false }) => {
    const selectedcard = useSelector((state) => state.gl_variables.selectedcard)
    
    if (!selectedcard) return null;
    
    const { name , user_id, location, order_type, payment_method: Payment, containers, orderMessage } = selectedcard;

    console.log(selectedcard)

    const handleBackdropClick = (e) => {
        // Only close if clicking the backdrop, not the content
        if (e.target === e.currentTarget) {
            close();
        }
    };

    const calculateTotalAmount = () => {
        if (!containers) return 0;
        
        let grandTotal = 0;
        try {
            // Iterate through each container
            Object.entries(containers).forEach(([containerId, items]) => {
                items.forEach(item => {
                    // Skip if item is unavailable
                    if (!item.is_available) return;

                    let customizationTotal = 0;

                    // Calculate customizations total
                    if (item.customizations) {
                        Object.entries(item.customizations).forEach(([optionId, optionChoices]) => {
                            Object.entries(optionChoices).forEach(([choiceName, choice]) => {
                                if (choice.is_available) {
                                    if (item.food_type === 'PK' && choice.pricing_type === 'INC') {
                                        customizationTotal += choice.price;
                                    } else if (choice.quantity > 0) {
                                        customizationTotal += choice.price;
                                    }
                                }
                            });
                        });
                    }

                    // Calculate price based on food type and pricing type
                    if (item.food_type === 'SA') {
                        grandTotal += (item.base_price * item.quantity);
                    } else if (item.food_type === 'MD' || item.food_type === 'PK') {
                        if (item.pricing_type === 'INC') {
                            grandTotal += item.main_dish_price + customizationTotal;
                        } else {
                            grandTotal += (item.base_price * (item.quantity || 1)) + customizationTotal;
                        }
                    }
                });
            });
        } catch (error) {
            console.error('Error calculating total:', error);
            return 0;
        }
        return grandTotal;
    };

    const totalAmount = calculateTotalAmount();

    return (
        <Sheet open={true} onOpenChange={close}>
            <SheetContent 
                side="right" 
                className={`w-full sm:w-[540px] bg-gray-900 border-gray-800 p-0 ${
                    isCompleted ? 'grayscale' : ''
                }`}
            >
                {/* Backdrop */}
                <div 
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[45]"
                    onClick={handleBackdropClick}
                />
                
                <div className={`fixed right-0 top-0 
                    ${selectedcard ? 'translate-x-0' : 'translate-x-full'}
                    h-[100dvh] w-full max-w-[400px]
                    bg-gray-900/95 border-l border-gray-800/50 
                    backdrop-blur-sm z-[50] 
                    flex flex-col
                    transition-all duration-300 ease-in-out`}>
                    
                    {/* Header - Fixed */}
                    <div className="flex-none bg-gray-900/95 backdrop-blur-sm border-b border-gray-800/50 p-4">
                        <div className="flex justify-between items-center"> 
                            <div>
                                <h2 className="text-lg font-bold text-white">{name}</h2>
                                <h2 className="text-lg font-bold text-white">Order #{user_id.slice(0, 8)}</h2>
                                <p className="text-xs text-gray-400 mt-1">{order_type}</p>
                            </div>
                            <button 
                                onClick={close}
                                className="p-2 rounded-lg hover:bg-gray-800/50 text-gray-400 
                                         hover:text-white transition-all"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Main Content - Scrollable */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="divide-y divide-gray-800/50">
                            {/* Order Info Section */}
                            <div className="p-4 bg-gray-800/10">
                                <div className="bg-gray-800/50 rounded-lg p-4 backdrop-blur-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            <span className="text-sm text-gray-300">
                                                {location}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <div className={`w-2 h-2 rounded-full ${
                                                Payment === 'Paid' ? 'bg-green-500' : 'bg-yellow-500'
                                            }`} />
                                            <span className={`text-sm font-medium ${
                                                Payment === 'Paid' ? 'text-green-400' : 'text-yellow-400'
                                            }`}>
                                                {Payment}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {orderMessage && (
                                <div className="p-4 bg-gray-800/10">
                                    <div className="bg-gray-800/50 rounded-lg p-4 backdrop-blur-sm">
                                        <div className="flex items-start space-x-2">
                                            <span className="text-yellow-500">📝</span>
                                            <p className="text-sm text-gray-300 leading-relaxed">
                                                {orderMessage}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Items Section */}
                            <div className="p-4 space-y-4">
                                {Object.entries(containers).map(([containerId, items]) => (
                                    <div key={containerId} 
                                         className="bg-gray-800/30 rounded-lg overflow-hidden hover:bg-gray-800/40 transition-colors">
                                        <div className="bg-gray-800/50 p-3 border-b border-gray-700/50">
                                            <h3 className="text-sm font-medium text-blue-300">
                                                Container #{containerId}
                                            </h3>
                                        </div>
                                        <div className="p-4 space-y-6">
                                            {items.map((item, index) => (
                                                <div key={index} className="space-y-3">
                                                    <div className="flex justify-between items-start">
                                                        <div className="space-y-1">
                                                            <p className="text-lg font-medium text-amber-200/90">
                                                                {item.item_name}
                                                            </p>
                                                            <p className="text-sm text-blue-300/80">
                                                                Qty: {item.quantity}
                                                            </p>
                                                        </div>
                                                        <p className="text-sm text-gray-400">GH₵{item.main_dish_price}</p>
                                                    </div>
                                                    
                                                    {item.customizations && (
                                                        <div className="pl-4 space-y-2 border-l-2 border-amber-500/20">
                                                            {Object.entries(item.customizations).map(([categoryId, customizations]) => (
                                                                <div key={categoryId}>
                                                                    {Object.values(customizations).map((custom, idx) => (
                                                                        <div key={idx} 
                                                                             className="flex justify-between text-sm items-center py-0.5">
                                                                            <span className="flex items-center gap-2 text-gray-300">
                                                                                <Circle className="w-1.5 h-1.5 text-blue-400" />
                                                                                <span className="font-medium">
                                                                                    {custom.name}
                                                                                </span>
                                                                                <span className="text-gray-500">
                                                                                    x{custom.quantity}
                                                                                </span>
                                                                            </span>
                                                                            <span className="text-xs text-gray-500">
                                                                                GH₵{custom.price}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Footer - Fixed */}
                            <div className="flex-none bg-gray-900/95 backdrop-blur-sm p-4 border-t border-gray-800/50">
                                <div className="flex justify-between text-sm text-gray-400">
                                    <span>Total Amount</span>
                                    <span>GH₵{totalAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default OrderDetailSheet;
