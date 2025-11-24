import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { 
  ShoppingCartIcon, 
  ClockIcon, 
  Menu as MenuIcon, 
  LogIn, 
  LogOut, 
  User, 
  LayoutDashboard 
} from "lucide-react";
import OrderTracking from "./order-tracking";
import { useAuth } from "@/hooks/use-auth";

interface HeaderProps {
  tableId: number | null;
}

const Header = ({ tableId }: HeaderProps) => {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const { user, logoutMutation } = useAuth();
  const [cartCount, setCartCount] = useState<number>(0);
  const [isTrackingOpen, setIsTrackingOpen] = useState<boolean>(false);
  
  // Get cart count from local storage
  useEffect(() => {
    const cart = localStorage.getItem("cart");
    if (cart) {
      try {
        const parsedCart = JSON.parse(cart);
        if (parsedCart.items) {
          setCartCount(parsedCart.items.length);
        }
      } catch (e) {
        console.error("Error parsing cart from localStorage", e);
      }
    }
  }, []);

  const openOrderTracking = () => {
    const currentOrder = localStorage.getItem("currentOrder");
    if (currentOrder) {
      setIsTrackingOpen(true);
    } else {
      toast({
        title: "No active order",
        description: "You don't have any active orders to track.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    logoutMutation.mutate();
    navigate("/");
  };

  const isActive = (path: string) => {
    return location === path ? "text-primary font-medium" : "text-neutral-dark hover:text-primary";
  };

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/">
              <h1 
                className="text-primary text-2xl font-bold cursor-pointer"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                Gourmét
              </h1>
            </Link>
          </div>
          
          <nav className="hidden md:flex space-x-6">
            <Link href="/" className={isActive("/")}>Home</Link>
            <Link href="/menu" className={isActive("/menu")}>Menu</Link>
            <Link href="/reservations" className={isActive("/reservations")}>Reservations</Link>
            {user?.isAdmin && (
              <Link href="/admin" className={isActive("/admin")}>Admin</Link>
            )}
          </nav>
          
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={openOrderTracking}
              className="hidden md:flex"
            >
              <ClockIcon className="h-5 w-5" />
            </Button>
            
            <Link href={tableId ? `/table/${tableId}` : "/order"}>
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCartIcon className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-secondary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>

            {/* Authentication Dropdown */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem disabled>
                    Signed in as <span className="font-semibold ml-1">{user.username}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {user.isAdmin && (
                    <DropdownMenuItem onClick={() => navigate("/admin")} className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Admin Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="icon">
                  <LogIn className="h-5 w-5" />
                </Button>
              </Link>
            )}
            
            <Sheet>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="md:hidden"
                >
                  <MenuIcon className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <nav className="flex flex-col space-y-4 mt-8">
                  <Link href="/" className="text-neutral-dark hover:text-primary py-2 transition">Home</Link>
                  <Link href="/menu" className="text-neutral-dark hover:text-primary py-2 transition">Menu</Link>
                  <Link href="/reservations" className="text-neutral-dark hover:text-primary py-2 transition">Reservations</Link>
                  {user?.isAdmin && (
                    <Link href="/admin" className="text-neutral-dark hover:text-primary py-2 transition">Admin</Link>
                  )}
                  <Button 
                    variant="ghost" 
                    onClick={openOrderTracking}
                    className="justify-start px-0 hover:text-primary"
                  >
                    Track Order
                  </Button>
                  {user ? (
                    <Button 
                      variant="ghost" 
                      onClick={handleLogout}
                      className="justify-start px-0 hover:text-red-600 text-red-500"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  ) : (
                    <Link href="/login" className="text-neutral-dark hover:text-primary py-2 transition flex items-center">
                      <LogIn className="mr-2 h-4 w-4" />
                      Sign In
                    </Link>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
        
        {tableId && (
          <div className="bg-[#E5C158] py-3 px-4 text-center">
            <p className="text-neutral-dark font-medium">
              You are at <span className="font-bold">Table #{tableId}</span>
            </p>
          </div>
        )}
      </header>

      {isTrackingOpen && (
        <OrderTracking 
          isOpen={isTrackingOpen} 
          onClose={() => setIsTrackingOpen(false)} 
        />
      )}
    </>
  );
};

export default Header;
