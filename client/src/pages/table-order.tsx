import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import Cart from "@/components/cart";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MenuCategory, MenuItem } from "@shared/schema";
import { useParams, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";

interface TableOrderProps {
  tableId: number;
}

const TableOrder = ({ tableId }: TableOrderProps) => {
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Validate table ID
  useEffect(() => {
    const fetchTableInfo = async () => {
      try {
        const response = await fetch(`/api/tables/number/${tableId}`);
        if (!response.ok) {
          toast({
            title: "Invalid Table",
            description: "This table doesn't exist. Please scan a valid QR code.",
            variant: "destructive",
          });
          setLocation("/");
        } else {
          // Initialize cart with table ID if not already set
          const existingCart = localStorage.getItem("cart");
          if (existingCart) {
            try {
              const parsedCart = JSON.parse(existingCart);
              if (parsedCart.tableId !== tableId) {
                parsedCart.tableId = tableId;
                localStorage.setItem("cart", JSON.stringify(parsedCart));
              }
            } catch (e) {
              console.error("Error updating cart with table ID", e);
              localStorage.setItem("cart", JSON.stringify({
                tableId,
                items: []
              }));
            }
          } else {
            localStorage.setItem("cart", JSON.stringify({
              tableId,
              items: []
            }));
          }
        }
      } catch (error) {
        console.error("Error validating table:", error);
        toast({
          title: "Error",
          description: "Could not validate table. Please try again.",
          variant: "destructive",
        });
      }
    };
    
    fetchTableInfo();
  }, [tableId, toast, setLocation]);

  // Fetch menu categories
  const { 
    data: categories, 
    isLoading: categoriesLoading,
    error: categoriesError
  } = useQuery<MenuCategory[]>({
    queryKey: ['/api/categories'],
  });

  // Set the active category to the first one when data loads
  useEffect(() => {
    if (categories && categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0].id);
    }
  }, [categories, activeCategory]);

  if (categoriesError) {
    toast({
      title: "Error loading menu",
      description: "There was a problem loading the menu categories.",
      variant: "destructive",
    });
  }

  return (
    <div className="py-8 px-4 bg-[#F8F5F2]">
      <div className="container mx-auto">
        <div className="mb-8 text-center">
          <h1 
            className="text-3xl font-bold mb-2"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Table #{tableId} Menu
          </h1>
          <p className="text-gray-600">
            Place your order directly from your device
          </p>
        </div>
        
        <Tabs defaultValue="menu" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="menu">View Menu</TabsTrigger>
            <TabsTrigger value="cart">Your Order</TabsTrigger>
          </TabsList>
          
          <TabsContent value="menu">
            {/* Categories Navigation */}
            {categoriesLoading ? (
              <div className="flex justify-center mb-6">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : categories && categories.length > 0 ? (
              <div className="mb-6 overflow-x-auto">
                <div className="flex space-x-2 p-1">
                  {categories.map((category) => (
                    <Button
                      key={category.id}
                      variant={activeCategory === category.id ? "default" : "outline"}
                      className={activeCategory === category.id ? "bg-[#8B4513]" : ""}
                      onClick={() => setActiveCategory(category.id)}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p>No menu categories available.</p>
              </div>
            )}
            
            {/* Menu Items */}
            {activeCategory && <MenuItems categoryId={activeCategory} tableId={tableId} />}
          </TabsContent>
          
          <TabsContent value="cart">
            <Cart tableId={tableId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Menu Items Component
interface MenuItemsProps {
  categoryId: number;
  tableId: number;
}

const MenuItems = ({ categoryId, tableId }: MenuItemsProps) => {
  const { toast } = useToast();

  // Fetch menu items for the selected category
  const { 
    data: menuItems, 
    isLoading,
    error
  } = useQuery<MenuItem[]>({
    queryKey: [`/api/categories/${categoryId}/menu-items`],
    enabled: !!categoryId,
  });

  if (error) {
    toast({
      title: "Error loading items",
      description: "Could not load menu items for this category.",
      variant: "destructive",
    });
  }

  // Add to cart functionality
  const addToCart = (item: MenuItem) => {
    // Get existing cart from localStorage
    const existingCart = localStorage.getItem("cart");
    let cart = existingCart ? JSON.parse(existingCart) : { tableId, items: [] };
    
    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex((i: any) => i.menuItemId === item.id);
    
    if (existingItemIndex >= 0) {
      // Increment quantity if item already exists
      cart.items[existingItemIndex].quantity += 1;
    } else {
      // Add new item to cart
      cart.items.push({
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1
      });
    }
    
    // Save updated cart to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));
    
    toast({
      title: "Added to order",
      description: `${item.name} has been added to your order.`,
    });
  };

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : menuItems && menuItems.length > 0 ? (
        menuItems.map((item) => (
          <div 
            key={item.id}
            className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col md:flex-row"
          >
            <div className="md:w-1/3 h-48 md:h-auto">
              <img 
                src={item.imageUrl} 
                alt={item.name} 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 md:p-6 md:w-2/3 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 
                    className="text-xl font-semibold"
                    style={{ fontFamily: "Cormorant Garamond, serif" }}
                  >
                    {item.name}
                  </h3>
                  <span className="font-medium text-[#8B4513]">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
                <p className="text-gray-600 mb-4">{item.description}</p>
              </div>
              <Button 
                onClick={() => addToCart(item)}
                className="self-start bg-[#8B4513] hover:bg-[#A05C2C]"
              >
                Add to Order <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">No items available in this category.</p>
        </div>
      )}
    </div>
  );
};

export default TableOrder;
