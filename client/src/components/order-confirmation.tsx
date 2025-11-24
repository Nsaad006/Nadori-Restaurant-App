import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import OrderTracking from "./order-tracking";

interface OrderConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: number;
  orderNumber: string;
  tableId: number;
  totalAmount: number;
  estimatedTime: string;
}

const OrderConfirmation = ({ 
  isOpen, 
  onClose, 
  orderId, 
  orderNumber, 
  tableId, 
  totalAmount, 
  estimatedTime 
}: OrderConfirmationProps) => {
  const { toast } = useToast();
  const [isTrackingOpen, setIsTrackingOpen] = useState<boolean>(false);

  const handleTrackOrder = () => {
    setIsTrackingOpen(true);
  };

  const handleReturnToMenu = () => {
    onClose();
    // Clear cart from localStorage
    localStorage.removeItem("cart");

    // Save current order to localStorage for tracking
    localStorage.setItem("currentOrder", JSON.stringify({
      orderId,
      orderNumber,
      tableId,
      totalAmount
    }));

    toast({
      title: "Order placed successfully",
      description: "Your order has been sent to the kitchen.",
    });
  };

  // Format estimated time for display
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Calculate wait time in minutes
  const calculateWaitTime = () => {
    const estimatedDate = new Date(estimatedTime);
    const currentDate = new Date();
    const diffMinutes = Math.round((estimatedDate.getTime() - currentDate.getTime()) / 60000);
    return `${diffMinutes}-${diffMinutes + 5} minutes`;
  };

  return (
    <>
      <Dialog open={isOpen && !isTrackingOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center mb-6">
            <div className="inline-block p-3 bg-green-100 rounded-full mb-4">
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>
            <DialogTitle 
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Order Confirmed!
            </DialogTitle>
            <DialogDescription>
              Your order has been received and is being prepared.
            </DialogDescription>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-md mb-6">
            <div className="flex justify-between mb-2">
              <span className="font-medium">Order ID:</span>
              <span>{orderNumber}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="font-medium">Estimated Wait Time:</span>
              <span>{calculateWaitTime()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Total:</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="text-center">
            <p className="mb-4">You can track the status of your order in real-time.</p>
            <Button 
              className="w-full bg-[#8B4513] hover:bg-[#A05C2C] mb-3"
              onClick={handleTrackOrder}
            >
              Track Order
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={handleReturnToMenu}
            >
              Return to Menu
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {isTrackingOpen && (
        <OrderTracking 
          isOpen={isTrackingOpen} 
          onClose={() => {
            setIsTrackingOpen(false);
            onClose();
          }} 
        />
      )}
    </>
  );
};

export default OrderConfirmation;
