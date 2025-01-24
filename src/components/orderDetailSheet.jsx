import React from 'react';
import { useSelector } from 'react-redux';
import { X, MapPin, Circle } from 'lucide-react';
import { Sheet, SheetContent } from '@/components/ui/sheet';

const OrderDetailSheet = ({ close, isCompleted = false }) => {
    const selectedcard = useSelector((state) => state.gl_variables.selectedcard)
    
    if (!selectedcard) return null;
    
    const { name, user_id, location, order_type, payment_method: Payment, containers: rawContainers, orderMessage } = selectedcard;

    // Normalize containers to always be an array
    const containers = rawContainers
        ? (Array.isArray(rawContainers) 
            ? rawContainers 
            : Object.values(rawContainers))
        : [];

    const calculateTotalAmount = () => {
        if (!containers || !Array.isArray(containers)) return 0;
        
        return containers.reduce((total, container) => {
            // Get the container items and repeat count
            const { items, repeatCount = 1 } = container;
            
            // Calculate the total for this container
            const containerTotal = items.reduce((itemTotal, item) => {
                if (!item.is_available) return itemTotal;
                
                let customizationTotal = 0;
                if (item.customizations) {
                    Object.entries(item.customizations).forEach(([optionId, optionChoices]) => {
                        Object.entries(optionChoices).forEach(([choiceName, choice]) => {
                            if (choice.is_available) {
                                if (item.food_type === 'PK' && choice.pricing_type === 'INC') {
                                    customizationTotal += Number(choice.price) || 0;
                                } else if (choice.quantity > 0) {
                                    customizationTotal += Number(choice.price) || 0;
                                }
                            }
                        });
                    });
                }

                if (item.food_type === 'SA') {
                    return itemTotal + (Number(item.base_price) * Number(item.quantity) || 0);
                } else if (item.food_type === 'MD' || item.food_type === 'PK') {
                    if (item.pricing_type === 'INC') {
                        return itemTotal + Number(item.main_dish_price || 0) + customizationTotal;
                    } else {
                        return itemTotal + (Number(item.base_price || 0) * Number(item.quantity || 1)) + customizationTotal;
                    }
                }
                return itemTotal;
            }, 0);

            // Multiply the container total by its repeat count
            return total + (containerTotal * repeatCount);
        }, 0);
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
                <div className="flex-1 overflow-y-auto " style={{ maxHeight: 'calc(100vh - 100px)' }}>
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

                        {/* Containers Section */}
                        {containers && containers.map((container, containerIndex) => (
                            <div key={containerIndex} className="p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-medium text-white">
                                        Basket {containerIndex + 1} 
                                        {container.repeatCount > 1 && 
                                            <span className="ml-2 text-sm font-medium text-yellow-400">
                                                (×{container.repeatCount})
                                            </span>
                                        }
                                    </h3>
                                </div>
                                <div className="space-y-4">
                                    {container.items.map((item, itemIndex) => (
                                        <div key={itemIndex} className="bg-gray-800/50 rounded-lg p-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="text-white">{item.item_name}</h4>
                                                    {item.quantity > 1 && (
                                                        <span className="text-sm text-gray-400">×{item.quantity}</span>
                                                    )}
                                                </div>
                                                <span className="text-yellow-400">
                                                    GHS {item.main_dish_price}
                                                </span>
                                            </div>
                                            
                                            {/* Customizations */}
                                            {item.customizations && Object.entries(item.customizations).map(([category, choices]) => (
                                                <div key={category} className="mt-2">
                                                    <div className="text-sm text-gray-400">{category}</div>
                                                    {Object.entries(choices).map(([name, choice]) => (
                                                        choice.is_available && choice.quantity > 0 && (
                                                            <div key={name} className="flex justify-between text-sm">
                                                                <span className="text-gray-500">
                                                                    {name}
                                                                    {choice.quantity > 1 && (
                                                                        <span className="text-sm text-gray-400 ml-1">×{choice.quantity}</span>
                                                                    )}
                                                                </span>
                                                                <span className="text-gray-400">
                                                                    GHS {(choice.price).toFixed(2)}
                                                                </span>
                                                            </div>
                                                        )
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer - Fixed */}
                <div className="flex-none bg-gray-900/95 backdrop-blur-sm border-t border-gray-800/50 p-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-400">Total Amount</span>
                        <span className="text-xl font-semibold text-yellow-400">
                            GHS {totalAmount.toFixed(2)}
                        </span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default OrderDetailSheet;
