import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Trash2, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import OrderConfirmation from "./order-confirmation";

interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
}

interface CartProps {
  tableId: number;
}

const Cart = ({ tableId }: CartProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState<boolean>(false);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const { toast } = useToast();

  // Calculate totals
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const tax = subtotal * 0.020; // 2% tax
  const total = subtotal + tax;

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        if (parsedCart.items) {
          setItems(parsedCart.items);
        }
        if (parsedCart.specialInstructions) {
          setSpecialInstructions(parsedCart.specialInstructions);
        }
      } catch (e) {
        console.error("Error parsing cart from localStorage", e);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify({
      tableId,
      items,
      specialInstructions
    }));
  }, [items, specialInstructions, tableId]);

  const updateItemQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(index);
      return;
    }

    const newItems = [...items];
    newItems[index] = { ...newItems[index], quantity: newQuantity };
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
    
    toast({
      title: "Item removed",
      description: "Item has been removed from your order.",
    });
  };

  const handleQuantityInput = (index: number, value: string) => {
    const quantity = parseInt(value);
    if (!isNaN(quantity) && quantity >= 1) {
      updateItemQuantity(index, quantity);
    }
  };

  const handleContinueShopping = () => {
    // Navigate to menu page with the table ID instead of going back
    window.location.href = `/menu?table=${tableId}`;
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart before placing an order.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await apiRequest("POST", "/api/orders", {
        tableId,
        items,
        specialInstructions
      });
      
      const orderData = await response.json();
      setOrderDetails(orderData);
      setIsConfirmationOpen(true);
      
    } catch (error) {
      console.error("Error placing order:", error);
      toast({
        title: "Failed to place order",
        description: "There was a problem processing your order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-[#8B4513] px-6 py-4">
          <h2 
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Your Order
          </h2>
          <p className="text-sm text-white/80">Table #{tableId}</p>
        </div>
        
        <div className="p-6">
          {items.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Your cart is empty</p>
              <Button 
                onClick={handleContinueShopping}
                className="bg-[#8B4513] hover:bg-[#A05C2C]"
              >
                Browse Menu
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-4 border-b">
                    <div>
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-gray-500">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateItemQuantity(index, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className={item.quantity <= 1 ? 'opacity-50 cursor-not-allowed' : ''}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityInput(index, e.target.value)}
                          className="w-16 text-center"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateItemQuantity(index, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="font-medium w-24 text-right">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Order Summary */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (2%)</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="font-semibold">Total</span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
              </div>
              
              {/* Special Instructions */}
              <div className="mb-6">
                <label htmlFor="specialInstructions" className="block text-gray-600 mb-2">
                  Special Instructions
                </label>
                <Textarea
                  id="specialInstructions"
                  rows={2}
                  placeholder="Any allergies or special requests?"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full"
                />
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  className="flex-1 bg-[#8B4513] hover:bg-[#A05C2C]"
                  onClick={handlePlaceOrder}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="animate-spin mr-2">⧗</span>
                      Processing...
                    </>
                  ) : "Place Order"}
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 border-[#8B4513] text-[#8B4513]"
                  onClick={handleContinueShopping}
                >
                  Continue Ordering
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      {orderDetails && (
        <OrderConfirmation
          isOpen={isConfirmationOpen}
          onClose={() => setIsConfirmationOpen(false)}
          orderId={orderDetails.id}
          orderNumber={orderDetails.orderNumber || `ORD-${orderDetails.id.toString().padStart(4, '0')}`}
          tableId={tableId}
          totalAmount={total}
          estimatedTime={orderDetails.estimatedReadyTime}
        />
      )}
    </>
  );
};

export default Cart;
