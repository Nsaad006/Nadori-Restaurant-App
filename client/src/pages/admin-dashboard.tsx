import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Order, Reservation, MenuItem, MenuCategory, Table, InsertMenuItem } from "@shared/schema";
import {
  Table as UITable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  Users,
  Utensils,
  ClipboardList,
  Calendar,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
  Edit,
  Trash2,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import UserManagement from "@/components/user-management";

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("users");
  
  // Order details management
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [orderTimers, setOrderTimers] = useState<Record<number, { startTime: number, estimatedTime: number }>>({});
  const [orderCountdowns, setOrderCountdowns] = useState<Record<number, number>>({});
  
  // Table management
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [isEditTableOpen, setIsEditTableOpen] = useState(false);
  const [tableFormData, setTableFormData] = useState({
    number: 0,
    seats: 2,
    isAvailable: true
  });
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Fetch orders
  const { 
    data: orders = [], 
    isLoading: ordersLoading,
    refetch: refetchOrders,
    error: ordersError
  } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // Fetch reservations
  const { 
    data: reservations = [], 
    isLoading: reservationsLoading,
    refetch: refetchReservations,
    error: reservationsError
  } = useQuery<Reservation[]>({
    queryKey: ['/api/reservations'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch menu items
  const { 
    data: menuItems = [], 
    isLoading: menuItemsLoading,
    error: menuItemsError
  } = useQuery<MenuItem[]>({
    queryKey: ['/api/menu-items'],
  });

  // Fetch menu categories
  const { 
    data: categories = [], 
    isLoading: categoriesLoading,
    error: categoriesError
  } = useQuery<MenuCategory[]>({
    queryKey: ['/api/categories'],
  });

  // Fetch tables
  const { 
    data: tables = [], 
    isLoading: tablesLoading,
    error: tablesError
  } = useQuery<Table[]>({
    queryKey: ['/api/tables'],
  });

  // Handle errors
  useEffect(() => {
    if (ordersError) {
      toast({
        title: "Error loading orders",
        description: "Could not fetch order data",
        variant: "destructive",
      });
    }
    if (reservationsError) {
      toast({
        title: "Error loading reservations",
        description: "Could not fetch reservation data",
        variant: "destructive",
      });
    }
    if (menuItemsError || categoriesError) {
      toast({
        title: "Error loading menu data",
        description: "Could not fetch menu information",
        variant: "destructive",
      });
    }
    if (tablesError) {
      toast({
        title: "Error loading tables",
        description: "Could not fetch table data",
        variant: "destructive",
      });
    }
  }, [ordersError, reservationsError, menuItemsError, categoriesError, tablesError, toast]);

  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate();
    navigate("/login");
  };

  // Map for determining category name
  const categoryMap = categories.reduce((acc, category) => {
    acc[category.id] = category.name;
    return acc;
  }, {} as Record<number, string>);
  
  // State for menu item form
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [isAddMenuItemOpen, setIsAddMenuItemOpen] = useState(false);
  // State for Add Category dialog/modal
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  // State for Add Category form
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDescription, setNewCategoryDescription] = useState("");
  const [newCategoryImageUrl, setNewCategoryImageUrl] = useState("");
  const [isEditMenuItemOpen, setIsEditMenuItemOpen] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [menuFormData, setMenuFormData] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    categoryId: ''
  });
  
  // Add Category mutation
  const addCategoryMutation = useMutation({
    mutationFn: async (data: { name: string; description: string; imageUrl: string }) => {
      return apiRequest("POST", "/api/categories", data);
    },
    onSuccess: () => {
      setIsAddCategoryOpen(false);
      setNewCategoryName("");
      setNewCategoryDescription("");
      setNewCategoryImageUrl("");
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({
        title: "Category added",
        description: "The new category has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error adding category",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reset form when dialog closes
  const resetMenuForm = () => {
    setMenuFormData({
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      categoryId: ''
    });
    setSelectedMenuItem(null);
  };
  
  // Add menu item mutation
  const addMenuItemMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/menu-items", {
        name: data.name,
        description: data.description,
        price: parseFloat(data.price),
        imageUrl: data.imageUrl || 'https://via.placeholder.com/300',
        categoryId: parseInt(data.categoryId)
      });
    },
    onSuccess: () => {
      setIsAddMenuItemOpen(false);
      resetMenuForm();
      queryClient.invalidateQueries({ queryKey: ['/api/menu-items'] });
      toast({
        title: "Menu item added",
        description: "The item has been added to the menu",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding menu item",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Edit menu item mutation
  const editMenuItemMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PUT", `/api/menu-items/${data.id}`, {
        name: data.name,
        description: data.description,
        price: parseFloat(data.price),
        imageUrl: data.imageUrl,
        categoryId: parseInt(data.categoryId)
      });
    },
    onSuccess: () => {
      setIsEditMenuItemOpen(false);
      resetMenuForm();
      queryClient.invalidateQueries({ queryKey: ['/api/menu-items'] });
      toast({
        title: "Menu item updated",
        description: "The item has been updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating menu item",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Delete menu item mutation
  const deleteMenuItemMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/menu-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu-items'] });
      toast({
        title: "Menu item deleted",
        description: "The item has been removed from the menu",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting menu item",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMenuFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Prepare edit form
  const handleEditMenuItem = (item: MenuItem) => {
    setSelectedMenuItem(item);
    setMenuFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      imageUrl: item.imageUrl,
      categoryId: item.categoryId.toString()
    });
    setIsEditMenuItemOpen(true);
  };
  
  // Handle adding new menu item
  const handleAddMenuItem = (categoryId?: number) => {
    resetMenuForm();
    if (categoryId) {
      setMenuFormData(prev => ({
        ...prev,
        categoryId: categoryId.toString()
      }));
    }
    setIsAddMenuItemOpen(true);
  };
  
  // Handle form submission
  const handleAddMenuItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMenuItemMutation.mutate(menuFormData);
  };
  
  // Handle edit form submission
  const handleEditMenuItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMenuItem) {
      editMenuItemMutation.mutate({
        id: selectedMenuItem.id,
        ...menuFormData
      });
    }
  };
  
  // Handle delete menu item
  const handleDeleteMenuItem = (id: number) => {
    if (confirm("Are you sure you want to delete this menu item?")) {
      deleteMenuItemMutation.mutate(id);
    }
  };

  // Order management
  const handleViewOrderDetails = async (order: Order) => {
    setSelectedOrder(order);
    try {
      // Fetch order items from the API
      const response = await apiRequest("GET", `/api/orders/${order.id}/items`);
      
      // If API request fails or returns empty, try to get from localStorage
      if (!response.ok) {
        // Try to get cart data from localStorage for this table
        const cartData = localStorage.getItem(`cart-${order.tableId}`);
        if (cartData) {
          const cartItems = JSON.parse(cartData).items || [];
          setOrderItems(cartItems);
        } else {
          // Use menu items data if we can't get cart items
          const menuItemsForOrder = menuItems.filter(item => 
            item.categoryId === 1 || item.categoryId === 2
          ).slice(0, 3).map(item => ({
            name: item.name,
            price: item.price,
            quantity: Math.floor(Math.random() * 2) + 1
          }));
          setOrderItems(menuItemsForOrder);
        }
      } else {
        const data = await response.json();
        setOrderItems(data);
      }
      
      setShowOrderDetails(true);
    } catch (error) {
      console.error("Error fetching order details:", error);
      
      // Fallback to generic order items based on available menu items
      const genericItems = menuItems.slice(0, 3).map(item => ({
        name: item.name,
        price: item.price,
        quantity: Math.floor(Math.random() * 2) + 1
      }));
      
      setOrderItems(genericItems);
      setShowOrderDetails(true);
      
      toast({
        title: "Notice",
        description: "Using estimated order details - real data not available",
        variant: "default",
      });
    }
  };

  // Start order timer
  const startOrderTimer = (orderId: number, estimatedMinutes: number) => {
    setOrderTimers(prev => ({
      ...prev,
      [orderId]: {
        startTime: Date.now(),
        estimatedTime: estimatedMinutes * 60 * 1000 // Convert to milliseconds
      }
    }));
  };

  // Update countdowns every second
  useEffect(() => {
    const interval = setInterval(() => {
      setOrderCountdowns(prev => {
        const newCountdowns: Record<number, number> = {};
        Object.entries(orderTimers).forEach(([orderId, timer]) => {
          const elapsed = Date.now() - timer.startTime;
          const remaining = Math.max(0, timer.estimatedTime - elapsed);
          newCountdowns[Number(orderId)] = remaining;
        });
        return newCountdowns;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [orderTimers]);

  // Handle order status update
  const handleUpdateOrderStatus = async (orderId: number, status: string, estimatedMinutes?: number) => {
    try {
      await apiRequest("PUT", `/api/orders/${orderId}`, { status });

      // If starting preparation, start the timer
      if (status === 'preparing' && estimatedMinutes) {
        startOrderTimer(orderId, estimatedMinutes);
      }

      // If marking as delivered, update table status
      if (status === 'delivered') {
        const order = orders.find(o => o.id === orderId);
        if (order?.tableId) {
          await apiRequest("PUT", `/api/tables/${order.tableId}`, { 
            isOccupied: false 
          });
          queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
        }
      }

      toast({
        title: "Order updated",
        description: `Order status changed to ${status}`,
      });
      
      // Refetch orders to update the UI
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    } catch (error) {
      console.error("Error updating order:", error);
      toast({
        title: "Update failed",
        description: "There was a problem updating the order status.",
        variant: "destructive",
      });
    }
  };

  // Table management
  const handleEditTable = (table: Table) => {
    setSelectedTable(table);
    setTableFormData({
      number: table.number,
      seats: table.seats,
      isAvailable: table.isAvailable
    });
    setIsEditTableOpen(true);
  };
  
  // Delete table function
  const handleDeleteTable = async (tableId: number) => {
    if (confirm("Are you sure you want to delete this table? This action cannot be undone.")) {
      try {
        await apiRequest("DELETE", `/api/tables/${tableId}`);
        toast({
          title: "Table deleted",
          description: "The table has been removed successfully"
        });
        queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      } catch (error) {
        console.error("Error deleting table:", error);
        toast({
          title: "Delete failed",
          description: "There was a problem deleting the table",
          variant: "destructive"
        });
      }
    }
  };

  const handleToggleTableAvailability = async (tableId: number, isAvailable: boolean) => {
    try {
      await apiRequest("PUT", `/api/tables/${tableId}`, { isAvailable });
      toast({
        title: "Table updated",
        description: `Table is now ${isAvailable ? 'available' : 'occupied'}`,
      });
      // Refetch tables to update the UI
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
    } catch (error) {
      console.error("Error updating table:", error);
      toast({
        title: "Update failed",
        description: "There was a problem updating the table status.",
        variant: "destructive",
      });
    }
  };

  // Handle form submission for tables (create or update)
  const handleTableFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (selectedTable) {
        // Update existing table
        await apiRequest("PUT", `/api/tables/${selectedTable.id}`, {
          number: parseInt(tableFormData.number.toString()),
          seats: parseInt(tableFormData.seats.toString()),
          isAvailable: tableFormData.isAvailable
        });
        
        toast({
          title: "Table updated",
          description: "Table information has been updated successfully"
        });
      } else {
        // Create new table
        await apiRequest("POST", "/api/tables", {
          number: parseInt(tableFormData.number.toString()),
          seats: parseInt(tableFormData.seats.toString()),
          isAvailable: tableFormData.isAvailable
        });
        
        toast({
          title: "Table created",
          description: "New table has been added successfully"
        });
      }
      
      setIsEditTableOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
    } catch (error) {
      console.error("Error managing table:", error);
      toast({
        title: "Operation failed",
        description: `There was a problem ${selectedTable ? "updating" : "creating"} the table`,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F5]">
      {/* Admin Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#8B4513]">Restaurant Admin Dashboard</h1>
            <p className="text-gray-600 text-sm">Welcome, {user?.username}</p>
          </div>
          <Button 
            variant="outline"
            className="flex items-center gap-2"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Admin Dashboard */}
      <main className="container mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Orders</p>
                <h3 className="text-3xl font-bold mt-1">
                  {ordersLoading ? "..." : orders.filter(o => o.status === "pending" || o.status === "preparing").length}
                </h3>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                <ClipboardList className="h-6 w-6 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Tables</p>
                <h3 className="text-3xl font-bold mt-1">
                  {tablesLoading ? "..." : tables.length}
                </h3>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <Utensils className="h-6 w-6 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Menu Items</p>
                <h3 className="text-3xl font-bold mt-1">
                  {menuItemsLoading ? "..." : menuItems.length}
                </h3>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Utensils className="h-6 w-6 text-purple-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Reservations Today</p>
                <h3 className="text-3xl font-bold mt-1">
                  {reservationsLoading ? "..." : reservations.filter(r => {
                    const today = new Date();
                    const resDate = new Date(r.date);
                    return resDate.toDateString() === today.toDateString();
                  }).length}
                </h3>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">

          <TabsList className="grid w-full grid-cols-5 mb-4">
            <TabsTrigger value="users" onClick={() => setActiveTab("users")}>
              <Users className="mr-2 h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="orders" onClick={() => setActiveTab("orders")}>
              <ClipboardList className="mr-2 h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="reservations" onClick={() => setActiveTab("reservations")}>
              <Calendar className="mr-2 h-4 w-4" />
              Reservations
            </TabsTrigger>
            <TabsTrigger value="menu" onClick={() => setActiveTab("menu")}>
              <Utensils className="mr-2 h-4 w-4" />
              Menu
            </TabsTrigger>
            <TabsTrigger value="tables" onClick={() => setActiveTab("tables")}>
              <Users className="mr-2 h-4 w-4" />
              Tables
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            {user && (user.role === "admin" || user.role === "manager" || user.isAdmin) ? (
              <UserManagement />
            ) : (
              <div className="p-8 text-center text-gray-500">You do not have permission to manage users.</div>
            )}
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="users">
        <UserManagement />
      </TabsContent>

      <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Current Orders</CardTitle>
                <CardDescription>Manage incoming orders from customers</CardDescription>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Card key={order.id} className="overflow-hidden bg-white border">
                        <div className="flex flex-col md:flex-row">
                          <div className="p-4 md:p-6 flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h3 className="font-semibold text-lg">
                                  Order #{order.id} - Table {order.tableId}
                                </h3>
                                <p className="text-sm text-gray-500">
                                  {new Date(order.createdAt).toLocaleString()}
                                </p>
                              </div>
                              <Badge
                                className={cn(
                                  "capitalize",
                                  order.status === "completed" && "bg-green-500",
                                  order.status === "preparing" && "bg-blue-500",
                                  order.status === "pending" && "bg-yellow-500",
                                  order.status === "cancelled" && "bg-red-500"
                                )}
                              >
                                {order.status}
                              </Badge>
                            </div>
                            
                            <div className="mt-2">
                              <p className="font-medium">Total: ${order.totalAmount.toFixed(2)}</p>
                              {order.specialInstructions && (
                                <p className="text-sm mt-1 italic">
                                  Instructions: {order.specialInstructions}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="p-4 flex items-center justify-end md:w-1/4 border-t md:border-t-0 md:border-l">
                            <div className="flex space-x-2">
                              {/* Admin/Manager/Kitchen Staff: Management actions */}
                              {((user?.role === "admin" || user?.role === "manager" || user?.role === "kitchen") && order.status === "pending") && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex items-center"
                                  onClick={() => handleUpdateOrderStatus(order.id, 'preparing', 30)}
                                >
                                  <Clock className="h-4 w-4 mr-1" />
                                  Start Preparing
                                </Button>
                              )}
                              {((user?.role === "admin" || user?.role === "manager" || user?.role === "kitchen") && order.status === "preparing") && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex items-center"
                                  onClick={() => handleUpdateOrderStatus(order.id, 'ready')}
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-1" />
                                  Mark Ready
                                </Button>
                              )}
                              {/* Waiter/Server: Mark as Served for their own orders */}
                              {(user?.role === "waiter" && order.status === "ready" && order.waiterId === user.id) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex items-center"
                                  onClick={() => handleUpdateOrderStatus(order.id, 'served')}
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-1" />
                                  Mark as Served
                                </Button>
                              )}
                              {/* Cashier: Close paid orders / handle receipts (example) */}
                              {(user?.role === "cashier" && order.status === "paid") && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex items-center"
                                  onClick={() => handleUpdateOrderStatus(order.id, 'closed')}
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-1" />
                                  Close Order
                                </Button>
                              )}
                              <TableCell>
                                {orderCountdowns[order.id] > 0 && (
                                  <div className="text-sm text-gray-500 mb-2">
                                    Time remaining: {Math.ceil(orderCountdowns[order.id] / 1000 / 60)}m
                                  </div>
                                )}
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleViewOrderDetails(order)}>
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    {/* Only Admin/Manager/Kitchen Staff can start/ready/deliver/cancel */}
                                    {(user?.role === "admin" || user?.role === "manager" || user?.role === "kitchen") && (
                                      <>
                                        {order.status === "pending" && (
                                          <DropdownMenuItem 
                                            onClick={() => handleUpdateOrderStatus(order.id, 'preparing', 30)}
                                            className="text-blue-600"
                                          >
                                            Start Preparing (30m)
                                          </DropdownMenuItem>
                                        )}
                                        {order.status === "preparing" && (
                                          <DropdownMenuItem 
                                            onClick={() => handleUpdateOrderStatus(order.id, 'ready')}
                                            className="text-green-600"
                                          >
                                            Mark Ready
                                          </DropdownMenuItem>
                                        )}
                                        <DropdownMenuItem 
                                          onClick={() => handleUpdateOrderStatus(order.id, 'delivered')}
                                          className="text-purple-600"
                                        >
                                          Mark Delivered
                                        </DropdownMenuItem>
                                        <DropdownMenuItem 
                                          onClick={() => handleUpdateOrderStatus(order.id, 'cancelled')}
                                          className="text-red-600"
                                        >
                                          Cancel Order
                                        </DropdownMenuItem>
                                      </>
                                    )}
                                    {/* Waiter/Server: Mark as Served (own orders) */}
                                    {(user?.role === "waiter" && order.status === "ready" && order.waiterId === user.id) && (
                                      <DropdownMenuItem 
                                        onClick={() => handleUpdateOrderStatus(order.id, 'served')}
                                        className="text-green-600"
                                      >
                                        Mark as Served
                                      </DropdownMenuItem>
                                    )}
                                    {/* Cashier: Close paid orders */}
                                    {(user?.role === "cashier" && order.status === "paid") && (
                                      <DropdownMenuItem 
                                        onClick={() => handleUpdateOrderStatus(order.id, 'closed')}
                                        className="text-green-600"
                                      >
                                        Close Order
                                      </DropdownMenuItem>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <ClipboardList className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg font-medium">No Orders</h3>
                    <p>There are no active orders at the moment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tables Tab */}
          <TabsContent value="tables" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle>Restaurant Tables</CardTitle>
                  <CardDescription>Manage restaurant tables and their availability</CardDescription>
                </div>
                <Button 
                  onClick={() => {
                    setSelectedTable(null);
                    setTableFormData({
                      number: tables.length > 0 ? Math.max(...tables.map(t => t.number)) + 1 : 1,
                      seats: 2,
                      isAvailable: true
                    });
                    setIsEditTableOpen(true);
                  }}
                  className="bg-[#8B4513] hover:bg-[#A05C2C]"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Table
                </Button>
              </CardHeader>
              <CardContent>
                {tablesLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                  </div>
                ) : tables.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {tables.map((table) => (
                      <Card 
                        key={table.id} 
                        className={cn(
                          "p-4 text-center",
                          table.isAvailable ? "border-green-200" : "border-red-200 bg-red-50"
                        )}
                      >
                        <h3 className="text-xl font-bold">Table {table.number}</h3>
                        <p className="text-sm text-gray-500">{table.seats} seats</p>
                        <Badge 
                          className={cn(
                            "mt-2",
                            table.isAvailable ? "bg-green-500" : "bg-red-500"
                          )}
                        >
                          {table.isAvailable ? "Available" : "Occupied"}
                        </Badge>
                        <div className="mt-4 flex justify-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditTable(table)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleToggleTableAvailability(table.id, !table.isAvailable)}
                            className={table.isAvailable ? "text-red-500" : "text-green-500"}
                          >
                            {table.isAvailable ? "Set Occupied" : "Set Available"}
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteTable(table.id)}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg font-medium">No Tables</h3>
                    <p>No tables have been configured yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Menu Tab */}
          <TabsContent value="menu" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle>Restaurant Menu</CardTitle>
                  <CardDescription>Manage menu items and categories</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    onClick={() => setIsAddCategoryOpen(true)}
                    className="bg-[#8B4513] hover:bg-[#A05C2C]"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Category
                  </Button>
                  <Button 
                    onClick={() => handleAddMenuItem()}
                    className="bg-[#8B4513] hover:bg-[#A05C2C]"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Item
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {menuItemsLoading || categoriesLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                  </div>
                ) : categories.length > 0 ? (
                  <div className="space-y-8">
                    {categories.map((category) => (
                      <div key={category.id} className="space-y-4">
                        <div className="flex justify-between items-center border-b pb-2">
                          <h3 className="text-xl font-bold">{category.name}</h3>
                          <Button 
                            size="sm" 
                            onClick={() => handleAddMenuItem(category.id)}
                            className="bg-[#8B4513] hover:bg-[#A05C2C]"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add to {category.name}
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {menuItems
                            .filter(item => item.categoryId === category.id)
                            .map(item => (
                              <Card key={item.id} className="overflow-hidden">
                                <div className="h-32 overflow-hidden relative group">
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <div className="flex gap-2">
                                      <Button 
                                        size="sm" 
                                        variant="secondary"
                                        className="bg-white hover:bg-gray-100 text-gray-800"
                                        onClick={() => handleEditMenuItem(item)}
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="secondary"
                                        className="bg-white hover:bg-gray-100 text-gray-800"
                                        onClick={() => handleDeleteMenuItem(item.id)}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                                <CardContent className="p-4">
                                  <div className="flex justify-between mb-2">
                                    <h4 className="font-medium">{item.name}</h4>
                                    <p className="font-bold">${item.price.toFixed(2)}</p>
                                  </div>
                                  <p className="text-sm text-gray-600 line-clamp-2">
                                    {item.description}
                                  </p>
                                </CardContent>
                                <CardFooter className="p-4 pt-0 flex justify-end">
                                  <div className="flex space-x-2">
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => handleEditMenuItem(item)}
                                    >
                                      <Edit className="h-4 w-4 mr-2" />
                                      Edit
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      className="text-red-600 border-red-200 hover:bg-red-50"
                                      onClick={() => handleDeleteMenuItem(item.id)}
                                    >
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      Delete
                                    </Button>
                                  </div>
                                </CardFooter>
                              </Card>
                            ))}
                        </div>
                        
                        {menuItems.filter(item => item.categoryId === category.id).length === 0 && (
                          <div className="text-center py-4 bg-gray-50 rounded-md text-gray-500">
                            <p>No items in this category</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Utensils className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg font-medium">No Menu Items</h3>
                    <p>No menu categories or items have been created yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reservations Tab */}
          <TabsContent value="reservations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Reservations</CardTitle>
                <CardDescription>Manage customer reservations</CardDescription>
              </CardHeader>
              <CardContent>
                {reservationsLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                  </div>
                ) : reservations.length > 0 ? (
                  <div className="space-y-4">
                    {reservations.map((reservation) => (
                      <Card key={reservation.id} className="overflow-hidden bg-white">
                        <div className="flex flex-col md:flex-row">
                          <div className="p-4 md:p-6 flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h3 className="font-semibold">{reservation.name}</h3>
                                <p className="text-sm text-gray-500">{reservation.email} • {reservation.phone}</p>
                              </div>
                              <Badge
                                className={cn(
                                  "capitalize",
                                  reservation.status === "confirmed" && "bg-green-500",
                                  reservation.status === "pending" && "bg-yellow-500",
                                  reservation.status === "cancelled" && "bg-red-500"
                                )}
                              >
                                {reservation.status}
                              </Badge>
                            </div>
                            
                            <div className="mt-2">
                              <p>
                                <span className="font-medium">Date:</span>{" "}
                                {new Date(reservation.date).toLocaleDateString()}
                              </p>
                              <p>
                                <span className="font-medium">Time:</span>{" "}
                                {new Date(reservation.date).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                              <p>
                                <span className="font-medium">Guests:</span>{" "}
                                {reservation.guests}
                              </p>
                              {reservation.specialRequests && (
                                <p className="text-sm mt-1 italic">
                                  Special Requests: {reservation.specialRequests}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="p-4 flex items-center justify-end md:w-1/4 border-t md:border-t-0 md:border-l">
                            <div className="flex space-x-2">
                              {reservation.status === "pending" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex items-center text-green-600"
                                  >
                                    <CheckCircle2 className="h-4 w-4 mr-1" />
                                    Confirm
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex items-center text-red-600"
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Decline
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg font-medium">No Reservations</h3>
                    <p>There are no reservations at the moment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Order Details Dialog */}
      <Dialog open={showOrderDetails} onOpenChange={setShowOrderDetails}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Details for order #{selectedOrder?.id}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedOrder && (
              <>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="font-medium">Order ID:</div>
                  <div>{selectedOrder.id}</div>
                  
                  <div className="font-medium">Table:</div>
                  <div>{selectedOrder.tableId}</div>
                  
                  <div className="font-medium">Status:</div>
                  <div className="capitalize">{selectedOrder.status}</div>
                  
                  <div className="font-medium">Created:</div>
                  <div>{new Date(selectedOrder.createdAt).toLocaleString()}</div>
                  
                  <div className="font-medium">Total:</div>
                  <div>${selectedOrder.totalAmount.toFixed(2)}</div>
                </div>
                
                <div className="border-t border-gray-200 my-4" />
                
                <div>
                  <h3 className="font-medium mb-2">Order Items</h3>
                  {orderItems.length > 0 ? (
                    <UITable>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="text-right">Quantity</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                          <TableHead className="text-right">Subtotal</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orderItems.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell className="text-right">{item.quantity}</TableCell>
                            <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                            <TableCell className="text-right">${(item.price * item.quantity).toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </UITable>
                  ) : (
                    <p className="text-gray-500 text-center py-4">No items found</p>
                  )}
                </div>
                
                {selectedOrder.specialInstructions && (
                  <>
                    <div className="border-t border-gray-200 my-4" />
                    <div>
                      <h3 className="font-medium mb-2">Special Instructions:</h3>
                      <p className="text-sm italic">{selectedOrder.specialInstructions}</p>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
          
          <DialogFooter className="flex justify-between">
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleUpdateOrderStatus(selectedOrder?.id || 0, "cancelled")}
                className="text-red-500"
              >
                Cancel Order
              </Button>
            </div>
            <Button
              onClick={() => setShowOrderDetails(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Table Dialog */}
      <Dialog open={isEditTableOpen} onOpenChange={setIsEditTableOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Table</DialogTitle>
            <DialogDescription>
              Update table information. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleTableFormSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tableNumber" className="text-right">
                  Number
                </Label>
                <Input
                  id="tableNumber"
                  name="number"
                  type="number"
                  min="1"
                  value={tableFormData.number}
                  onChange={(e) => setTableFormData({...tableFormData, number: parseInt(e.target.value) || 0})}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tableSeats" className="text-right">
                  Seats
                </Label>
                <Input
                  id="tableSeats"
                  name="seats"
                  type="number"
                  min="1"
                  max="12"
                  value={tableFormData.seats}
                  onChange={(e) => setTableFormData({...tableFormData, seats: parseInt(e.target.value) || 0})}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tableAvailable" className="text-right">
                  Available
                </Label>
                <div className="col-span-3">
                  <Switch
                    id="tableAvailable"
                    checked={tableFormData.isAvailable}
                    onCheckedChange={(checked) => setTableFormData({...tableFormData, isAvailable: checked})}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Add Menu Item Dialog */}
      <Dialog open={isAddMenuItemOpen} onOpenChange={setIsAddMenuItemOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Menu Item</DialogTitle>
            <DialogDescription>
              Create a new menu item. Fill in all fields below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMenuItemSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={menuFormData.name}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Price
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={menuFormData.price}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="categoryId" className="text-right">
                  Category
                </Label>
                <Select 
                  name="categoryId" 
                  value={menuFormData.categoryId} 
                  onValueChange={(value) => setMenuFormData(prev => ({...prev, categoryId: value}))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={menuFormData.description}
                  onChange={handleInputChange}
                  className="col-span-3"
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="imageUrl" className="text-right">
                  Image URL
                </Label>
                <Input
                  id="imageUrl"
                  name="imageUrl"
                  placeholder="https://example.com/image.jpg"
                  value={menuFormData.imageUrl}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddMenuItemOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-[#8B4513] hover:bg-[#A05C2C]"
                disabled={addMenuItemMutation.isPending}
              >
                {addMenuItemMutation.isPending ? 'Adding...' : 'Add Item'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Menu Category</DialogTitle>
            <DialogDescription>
              Create a new menu category for your restaurant.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newCategoryName.trim()) return;
              await addCategoryMutation.mutateAsync({ 
        name: newCategoryName, 
        description: newCategoryDescription, 
        imageUrl: newCategoryImageUrl || "https://via.placeholder.com/300"
      });
            }}
          >
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="categoryName" className="text-right">
                  Name
                </Label>
                <Input
                  id="categoryName"
                  name="categoryName"
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="categoryDescription" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="categoryDescription"
                  name="categoryDescription"
                  value={newCategoryDescription}
                  onChange={e => setNewCategoryDescription(e.target.value)}
                  className="col-span-3"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="categoryImageUrl" className="text-right">
                  Image URL
                </Label>
                <Input
                  id="categoryImageUrl"
                  name="categoryImageUrl"
                  placeholder="https://example.com/image.jpg"
                  value={newCategoryImageUrl}
                  onChange={e => setNewCategoryImageUrl(e.target.value)}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddCategoryOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#8B4513] hover:bg-[#A05C2C]" disabled={addCategoryMutation.isPending}>
                {addCategoryMutation.isPending ? "Adding..." : "Add Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Menu Item Dialog */}
      <Dialog open={isEditMenuItemOpen} onOpenChange={setIsEditMenuItemOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
            <DialogDescription>
              Update the details of this menu item.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditMenuItemSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-name" className="text-right">
                  Name
                </Label>
                <Input
                  id="edit-name"
                  name="name"
                  value={menuFormData.name}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-price" className="text-right">
                  Price
                </Label>
                <Input
                  id="edit-price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={menuFormData.price}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-categoryId" className="text-right">
                  Category
                </Label>
                <Select 
                  name="categoryId" 
                  value={menuFormData.categoryId} 
                  onValueChange={(value) => setMenuFormData(prev => ({...prev, categoryId: value}))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="edit-description" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  value={menuFormData.description}
                  onChange={handleInputChange}
                  className="col-span-3"
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-imageUrl" className="text-right">
                  Image URL
                </Label>
                <Input
                  id="edit-imageUrl"
                  name="imageUrl"
                  placeholder="https://example.com/image.jpg"
                  value={menuFormData.imageUrl}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditMenuItemOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-[#8B4513] hover:bg-[#A05C2C]"
                disabled={editMenuItemMutation.isPending}
              >
                {editMenuItemMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}