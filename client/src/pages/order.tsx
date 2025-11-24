import Cart from "@/components/cart";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

const Order = () => {
  const [tableId, setTableId] = useState<number>(12); // Default table ID
  
  // Check for table ID in URL parameters or localStorage
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    
    if (tableParam) {
      const tableNumber = parseInt(tableParam);
      if (!isNaN(tableNumber)) {
        setTableId(tableNumber);
        
        // Update cart with table ID
        const existingCart = localStorage.getItem("cart");
        if (existingCart) {
          try {
            const parsedCart = JSON.parse(existingCart);
            parsedCart.tableId = tableNumber;
            localStorage.setItem("cart", JSON.stringify(parsedCart));
          } catch (e) {
            console.error("Error updating cart with table ID", e);
          }
        } else {
          // Initialize cart with table ID
          localStorage.setItem("cart", JSON.stringify({
            tableId: tableNumber,
            items: []
          }));
        }
      }
    } else {
      // Try to get table ID from cart in localStorage
      const existingCart = localStorage.getItem("cart");
      if (existingCart) {
        try {
          const parsedCart = JSON.parse(existingCart);
          if (parsedCart.tableId) {
            setTableId(parsedCart.tableId);
          }
        } catch (e) {
          console.error("Error parsing cart from localStorage", e);
        }
      }
    }
  }, []);
  
  // Fetch table information
  const { 
    data: table, 
    isLoading: tableLoading 
  } = useQuery({
    queryKey: [`/api/tables/number/${tableId}`],
    enabled: !!tableId,
  });

  return (
    <section className="py-12 bg-[#F8F5F2]">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h1 
            className="text-3xl md:text-4xl font-bold mb-3"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Your Order
          </h1>
          <p className="text-gray-600">
            {tableLoading ? (
              <Skeleton className="h-5 w-40 mx-auto" />
            ) : (
              `Table #${tableId} • ${table?.seats || 4} Seats`
            )}
          </p>
        </div>
        
        <Cart tableId={tableId} />
      </div>
    </section>
  );
};

export default Order;
