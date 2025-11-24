import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Order, Reservation } from "@shared/schema";
import { Eye, Check, X, RefreshCw } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from "@/components/ui/dialog";
import { QRCode } from "@/components/ui/qr-code";

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await apiRequest("GET", "/api/me");
        const data = await response.json();
        if (data && data.id) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        // User not authenticated
        console.log("User not authenticated");
      }
    };
    
    checkAuth();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await apiRequest("POST", "/api/login", {
        username,
        password
      });
      
      const data = await response.json();
      if (data && data.id) {
        setIsAuthenticated(true);
        toast({
          title: "Login successful",
          description: "Welcome to the admin dashboard.",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Login failed",
        description: "Invalid username or password.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/logout");
      setIsAuthenticated(false);
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#F8F5F2]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Admin Login</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access the dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium">
                  Username
                </label>
                <Input 
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <Input 
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-[#8B4513] hover:bg-[#A05C2C]"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>
              <p className="text-xs text-center text-gray-500 mt-4">
                Hint: Default login is username: admin, password: admin123
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Button 
          variant="outline" 
          onClick={handleLogout}
        >
          Logout
        </Button>
      </div>
      
      <Tabs defaultValue="orders">
        <TabsList className="mb-6">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="reservations">Reservations</TabsTrigger>
          <TabsTrigger value="tables">Tables</TabsTrigger>
        </TabsList>
        
        <TabsContent value="orders">
          <OrdersManagement />
        </TabsContent>
        
        <TabsContent value="reservations">
          <ReservationsManagement />
        </TabsContent>
        
        <TabsContent value="tables">
          <TablesManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Orders Management Component
const OrdersManagement = () => {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isOrderDetailsOpen, setIsOrderDetailsOpen] = useState<boolean>(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch all orders
  const { 
    data: orders, 
    isLoading, 
    refetch
  } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
  });

  // Update order status mutation
  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      return apiRequest("PUT", `/api/orders/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({
        title: "Order updated",
        description: "The order status has been updated successfully.",
      });
      setIsOrderDetailsOpen(false);
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "There was a problem updating the order status.",
        variant: "destructive",
      });
    }
  });

  // View order details
  const handleViewOrder = async (orderId: number) => {
    try {
      const response = await apiRequest("GET", `/api/orders/${orderId}`);
      const data = await response.json();
      setSelectedOrder(data);
      setIsOrderDetailsOpen(true);
    } catch (error) {
      console.error("Error fetching order details:", error);
      toast({
        title: "Error",
        description: "Could not load order details.",
        variant: "destructive",
      });
    }
  };

  // Update order status
  const handleUpdateStatus = (id: number, status: string) => {
    updateOrderMutation.mutate({ id, status });
  };

  // Filter orders by status
  const filteredOrders = orders ? 
    statusFilter === "all" 
      ? orders 
      : orders.filter(order => order.status === statusFilter)
    : [];

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Current Orders</CardTitle>
          <div className="flex gap-3">
            <Select 
              value={statusFilter} 
              onValueChange={setStatusFilter}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="preparing">Preparing</SelectItem>
                <SelectItem value="ready">Ready</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => refetch()}
              className="flex items-center gap-1"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading orders...</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Table</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map(order => (
                  <TableRow key={order.id}>
                    <TableCell>#{order.id}</TableCell>
                    <TableCell>Table {order.tableId}</TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>${order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>{formatDate(order.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleViewOrder(order.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {order.status !== 'ready' && order.status !== 'completed' && order.status !== 'cancelled' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-green-600"
                            onClick={() => order.status === 'pending' 
                              ? handleUpdateStatus(order.id, 'preparing') 
                              : handleUpdateStatus(order.id, 'ready')}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-red-500"
                            onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p>No orders found.</p>
          </div>
        )}
      </CardContent>

      {/* Order Details Dialog */}
      {selectedOrder && (
        <Dialog open={isOrderDetailsOpen} onOpenChange={setIsOrderDetailsOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Order #{selectedOrder.id} Details</DialogTitle>
              <DialogDescription>
                Table #{selectedOrder.tableId} • {formatDate(selectedOrder.createdAt)}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Order Items</h4>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item: any) => (
                    <div 
                      key={item.id} 
                      className="flex justify-between py-2 border-b"
                    >
                      <span>{item.quantity}x Item #{item.menuItemId}</span>
                      <span>${item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex justify-between font-medium">
                <span>Total Amount:</span>
                <span>${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
              
              {selectedOrder.specialInstructions && (
                <div>
                  <h4 className="font-semibold mb-1">Special Instructions</h4>
                  <p className="text-sm p-2 bg-gray-50 rounded">
                    {selectedOrder.specialInstructions}
                  </p>
                </div>
              )}
              
              <div>
                <h4 className="font-semibold mb-2">Update Status</h4>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    size="sm"
                    variant={selectedOrder.status === 'pending' ? 'default' : 'outline'}
                    className={selectedOrder.status === 'pending' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'pending')}
                  >
                    Pending
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedOrder.status === 'preparing' ? 'default' : 'outline'}
                    className={selectedOrder.status === 'preparing' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'preparing')}
                  >
                    Preparing
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedOrder.status === 'ready' ? 'default' : 'outline'}
                    className={selectedOrder.status === 'ready' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'ready')}
                  >
                    Ready
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedOrder.status === 'completed' ? 'default' : 'outline'}
                    className={selectedOrder.status === 'completed' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'completed')}
                  >
                    Completed
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedOrder.status === 'cancelled' ? 'default' : 'outline'}
                    className={selectedOrder.status === 'cancelled' ? 'bg-red-500 hover:bg-red-600' : 'text-red-500'}
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled')}
                  >
                    Cancelled
                  </Button>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsOrderDetailsOpen(false)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

// Status Badge Component
const StatusBadge = ({ status }: { status: string }) => {
  let bgColor = "";
  let textColor = "";
  
  switch (status) {
    case "pending":
      bgColor = "bg-yellow-100";
      textColor = "text-yellow-800";
      break;
    case "preparing":
      bgColor = "bg-blue-100";
      textColor = "text-blue-800";
      break;
    case "ready":
      bgColor = "bg-green-100";
      textColor = "text-green-800";
      break;
    case "completed":
      bgColor = "bg-gray-100";
      textColor = "text-gray-800";
      break;
    case "cancelled":
      bgColor = "bg-red-100";
      textColor = "text-red-800";
      break;
    default:
      bgColor = "bg-gray-100";
      textColor = "text-gray-800";
  }
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

// Reservations Management Component
const ReservationsManagement = () => {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isReservationDetailsOpen, setIsReservationDetailsOpen] = useState<boolean>(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch all reservations
  const { 
    data: reservations, 
    isLoading, 
    refetch
  } = useQuery<Reservation[]>({
    queryKey: ['/api/reservations'],
  });

  // Update reservation status mutation
  const updateReservationMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      return apiRequest("PUT", `/api/reservations/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reservations'] });
      toast({
        title: "Reservation updated",
        description: "The reservation status has been updated successfully.",
      });
      setIsReservationDetailsOpen(false);
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "There was a problem updating the reservation status.",
        variant: "destructive",
      });
    }
  });

  // View reservation details
  const handleViewReservation = async (reservationId: number) => {
    try {
      const response = await apiRequest("GET", `/api/reservations/${reservationId}`);
      const data = await response.json();
      setSelectedReservation(data);
      setIsReservationDetailsOpen(true);
    } catch (error) {
      console.error("Error fetching reservation details:", error);
      toast({
        title: "Error",
        description: "Could not load reservation details.",
        variant: "destructive",
      });
    }
  };

  // Update reservation status
  const handleUpdateStatus = (id: number, status: string) => {
    updateReservationMutation.mutate({ id, status });
  };

  // Filter reservations by status
  const filteredReservations = reservations ? 
    statusFilter === "all" 
      ? reservations 
      : reservations.filter(reservation => reservation.status === statusFilter)
    : [];

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Reservations</CardTitle>
          <div className="flex gap-3">
            <Select 
              value={statusFilter} 
              onValueChange={setStatusFilter}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reservations</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => refetch()}
              className="flex items-center gap-1"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading reservations...</p>
          </div>
        ) : filteredReservations.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Guests</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReservations.map(reservation => (
                  <TableRow key={reservation.id}>
                    <TableCell>#{reservation.id}</TableCell>
                    <TableCell>{reservation.name}</TableCell>
                    <TableCell>{reservation.guests}</TableCell>
                    <TableCell>{formatDate(reservation.date)}</TableCell>
                    <TableCell>
                      <StatusBadge status={reservation.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleViewReservation(reservation.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {reservation.status === 'pending' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-green-600"
                            onClick={() => handleUpdateStatus(reservation.id, 'confirmed')}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {reservation.status !== 'cancelled' && reservation.status !== 'completed' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-red-500"
                            onClick={() => handleUpdateStatus(reservation.id, 'cancelled')}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p>No reservations found.</p>
          </div>
        )}
      </CardContent>

      {/* Reservation Details Dialog */}
      {selectedReservation && (
        <Dialog open={isReservationDetailsOpen} onOpenChange={setIsReservationDetailsOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Reservation #{selectedReservation.id}</DialogTitle>
              <DialogDescription>
                Created on {formatDate(selectedReservation.date)}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-medium">{selectedReservation.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Guests</p>
                  <p className="font-medium">{selectedReservation.guests}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{selectedReservation.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{selectedReservation.phone}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Status</p>
                  <StatusBadge status={selectedReservation.status} />
                </div>
              </div>
              
              {selectedReservation.specialRequests && (
                <div>
                  <p className="text-sm text-gray-500">Special Requests</p>
                  <p className="text-sm p-2 bg-gray-50 rounded">
                    {selectedReservation.specialRequests}
                  </p>
                </div>
              )}
              
              <div>
                <h4 className="font-semibold mb-2">Update Status</h4>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    size="sm"
                    variant={selectedReservation.status === 'pending' ? 'default' : 'outline'}
                    className={selectedReservation.status === 'pending' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedReservation.id, 'pending')}
                  >
                    Pending
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedReservation.status === 'confirmed' ? 'default' : 'outline'}
                    className={selectedReservation.status === 'confirmed' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedReservation.id, 'confirmed')}
                  >
                    Confirmed
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedReservation.status === 'completed' ? 'default' : 'outline'}
                    className={selectedReservation.status === 'completed' ? 'bg-[#8B4513]' : ''}
                    onClick={() => handleUpdateStatus(selectedReservation.id, 'completed')}
                  >
                    Completed
                  </Button>
                  <Button 
                    size="sm"
                    variant={selectedReservation.status === 'cancelled' ? 'default' : 'outline'}
                    className={selectedReservation.status === 'cancelled' ? 'bg-red-500 hover:bg-red-600' : 'text-red-500'}
                    onClick={() => handleUpdateStatus(selectedReservation.id, 'cancelled')}
                  >
                    Cancelled
                  </Button>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsReservationDetailsOpen(false)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

// Tables Management Component
const TablesManagement = () => {
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [isQRDialogOpen, setIsQRDialogOpen] = useState<boolean>(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const baseUrl = typeof window !== 'undefined' ? `${window.location.origin}/table/` : '';
  
  // Fetch all tables
  const { 
    data: tables, 
    isLoading, 
    refetch
  } = useQuery({
    queryKey: ['/api/tables'],
  });

  // Update table availability mutation
  const updateTableMutation = useMutation({
    mutationFn: async ({ id, isAvailable }: { id: number, isAvailable: boolean }) => {
      return apiRequest("PUT", `/api/tables/${id}`, { isAvailable });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      toast({
        title: "Table updated",
        description: "The table availability has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "There was a problem updating the table.",
        variant: "destructive",
      });
    }
  });

  // Toggle table availability
  const toggleAvailability = (id: number, currentAvailability: boolean) => {
    updateTableMutation.mutate({ 
      id, 
      isAvailable: !currentAvailability 
    });
  };

  // Show QR code for table
  const showQRCode = (table: any) => {
    setSelectedTable(table);
    setIsQRDialogOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Tables</CardTitle>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="flex items-center gap-1"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading tables...</p>
          </div>
        ) : tables && tables.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {tables.map((table: any) => (
              <Card key={table.id} className={`border ${table.isAvailable ? 'border-green-300' : 'border-red-300'}`}>
                <CardContent className="p-4">
                  <div className="text-center mb-4">
                    <h3 className="text-xl font-semibold">Table #{table.number}</h3>
                    <p className="text-sm text-gray-500">{table.seats} Seats</p>
                    <p className={`text-sm ${table.isAvailable ? 'text-green-600' : 'text-red-600'} font-medium mt-1`}>
                      {table.isAvailable ? 'Available' : 'Unavailable'}
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full text-[#8B4513] border-[#8B4513]"
                      onClick={() => showQRCode(table)}
                    >
                      View QR Code
                    </Button>
                    <Button 
                      variant={table.isAvailable ? "destructive" : "default"}
                      className={!table.isAvailable ? "bg-green-600 hover:bg-green-700" : ""}
                      onClick={() => toggleAvailability(table.id, table.isAvailable)}
                    >
                      {table.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p>No tables found.</p>
          </div>
        )}
      </CardContent>

      {/* QR Code Dialog */}
      {selectedTable && (
        <Dialog open={isQRDialogOpen} onOpenChange={setIsQRDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Table #{selectedTable.number} QR Code</DialogTitle>
              <DialogDescription>
                Scan this QR code to access the ordering system for this table.
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex flex-col items-center justify-center py-4">
              <QRCode 
                value={`${baseUrl}${selectedTable.number}`}
                size={200}
                className="mx-auto"
              />
              <p className="mt-4 text-center text-sm text-gray-500">
                URL: {baseUrl}{selectedTable.number}
              </p>
            </div>
            
            <DialogFooter>
              <Button 
                onClick={() => {
                  // Create a download link for the QR code
                  const svg = document.querySelector('.flex.flex-col.items-center svg');
                  if (svg) {
                    const svgData = new XMLSerializer().serializeToString(svg);
                    const blob = new Blob([svgData], { type: 'image/svg+xml' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `table-${selectedTable.number}-qr.svg`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }
                }}
                className="bg-[#8B4513] hover:bg-[#A05C2C]"
              >
                Download QR Code
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

export default Admin;
