import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, CheckCircle, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";

interface OrderTrackingProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OrderStatus {
  id: number;
  tableId: number;
  status: string;
  totalAmount: number;
  specialInstructions?: string;
  createdAt: string;
  estimatedReadyTime: string;
  orderNumber?: string;
}

const OrderTracking = ({ isOpen, onClose }: OrderTrackingProps) => {
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [remainingTime, setRemainingTime] = useState<number>(0);

  // Set up polling for order status
  useEffect(() => {
    const fetchOrderStatus = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Get order ID from localStorage
        const orderData = localStorage.getItem("currentOrder");
        if (!orderData) {
          setError("No active order found");
          setLoading(false);
          return;
        }

        const { orderId } = JSON.parse(orderData);
        const response = await apiRequest("GET", `/api/orders/${orderId}`);
        const data = await response.json();
        
        // Add estimated time if not present (for demo purposes)
        const orderWithEstimatedTime = {
          ...data,
          estimatedReadyTime: data.estimatedReadyTime || new Date(new Date().getTime() + 15 * 60000).toISOString(),
          orderNumber: `ORD-${data.id.toString().padStart(4, '0')}`
        };
        
        setOrder(orderWithEstimatedTime);
        
        // Calculate remaining time
        if (orderWithEstimatedTime.estimatedReadyTime) {
          const estimatedTime = new Date(orderWithEstimatedTime.estimatedReadyTime).getTime();
          const currentTime = new Date().getTime();
          const timeRemaining = Math.max(0, Math.round((estimatedTime - currentTime) / 60000)); // in minutes
          setRemainingTime(timeRemaining);
        }
      } catch (err) {
        console.error("Error fetching order status:", err);
        setError("Failed to load order status");
      } finally {
        setLoading(false);
      }
    };

    let intervalId: number | null = null;

    if (isOpen) {
      // Fetch immediately when opened
      fetchOrderStatus();
      
      // Then set up polling every 30 seconds to get real-time updates
      intervalId = window.setInterval(fetchOrderStatus, 30000);
    }

    // Clean up interval when dialog closes
    return () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  }, [isOpen]);

  // Format time for display
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle 
            className="text-xl font-bold"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Order Status
          </DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="absolute right-4 top-4">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>
        
        {loading ? (
          <div className="py-6 text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading order status...</p>
          </div>
        ) : error ? (
          <div className="py-6 text-center text-red-500">
            <p>{error}</p>
          </div>
        ) : order ? (
          <>
            <div className="mb-6">
              <div className="flex justify-between mb-2">
                <span className="font-medium">Order ID:</span>
                <span>{order.orderNumber}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="font-medium">Table:</span>
                <span>#{order.tableId}</span>
              </div>
            </div>
            
            <div className="mb-6">
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-neutral-200"></div>
                
                <div className="relative flex items-start mb-6 pl-10">
                  <div className="absolute left-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center -ml-4">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium">Order Received</h4>
                    <p className="text-sm text-neutral-600">{formatTime(order.createdAt)}</p>
                  </div>
                </div>
                
                <div className="relative flex items-start mb-6 pl-10">
                  <div className="absolute left-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center -ml-4">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium">Preparation Started</h4>
                    <p className="text-sm text-neutral-600">
                      {formatTime(new Date(new Date(order.createdAt).getTime() + 3 * 60000).toString())}
                    </p>
                  </div>
                </div>
                
                <div className="relative flex items-start mb-6 pl-10">
                  <div className={`absolute left-0 w-8 h-8 ${order.status === 'ready' ? 'bg-green-500' : 'bg-[#8B4513] animate-pulse'} rounded-full flex items-center justify-center -ml-4`}>
                    {order.status === 'ready' ? (
                      <CheckCircle className="h-5 w-5 text-white" />
                    ) : (
                      <Clock className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium">Cooking in Progress</h4>
                    <p className="text-sm text-neutral-600">
                      {order.status === 'ready' ? 'Completed' : 'Current stage'}
                    </p>
                  </div>
                </div>
                
                <div className="relative flex items-start pl-10">
                  <div className={`absolute left-0 w-8 h-8 ${order.status === 'ready' ? 'bg-green-500' : 'bg-neutral-300'} rounded-full flex items-center justify-center -ml-4`}>
                    {order.status === 'ready' ? (
                      <CheckCircle className="h-5 w-5 text-white" />
                    ) : (
                      <Clock className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium">Ready to Serve</h4>
                    <p className="text-sm text-neutral-600">
                      {order.status === 'ready' 
                        ? formatTime(order.estimatedReadyTime) 
                        : `Estimated: ${formatTime(order.estimatedReadyTime)}`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {order.status !== 'ready' && (
              <div className="text-center mt-4">
                <p className="mb-2 text-sm text-neutral-600">Estimated wait time remaining:</p>
                <p className="text-xl font-semibold text-primary">
                  {remainingTime} minute{remainingTime !== 1 ? 's' : ''}
                </p>
              </div>
            )}

            {order.status === 'ready' && (
              <div className="text-center mt-4 p-4 bg-green-50 rounded-md">
                <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="text-green-700 font-medium">
                  Your order is ready to be served!
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="py-6 text-center">
            <p>No order information available</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default OrderTracking;
