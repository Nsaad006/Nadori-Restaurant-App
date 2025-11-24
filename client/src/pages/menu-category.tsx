import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import { MenuCategory, MenuItem } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const MenuCategoryPage = () => {
  const { toast } = useToast();
  // Type assert params to have categoryId property as a non-undefined string
  const params = useParams<{ categoryId: string }>();
  // Now TypeScript knows categoryId is a string
  const categoryId = parseInt(params.categoryId);

  if (isNaN(categoryId)) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Invalid Category</h2>
        <p className="mb-4">The category you're looking for doesn't exist.</p>
        <Link href="/menu">
          <button className="text-[#8B4513] hover:text-[#6A340F] transition-colors">
            <ArrowRight className="h-4 w-4 mr-1 inline rotate-180" /> Back to Menu
          </button>
        </Link>
      </div>
    );
  }

  // Get category details
  const { 
    data: category,
    isLoading: categoryLoading,
    error: categoryError
  } = useQuery<MenuCategory>({
    queryKey: [`/api/categories/${categoryId}`],
  });

  // Get menu items for category
  const { 
    data: menuItems,
    isLoading: itemsLoading,
    error: itemsError
  } = useQuery<MenuItem[]>({
    queryKey: [`/api/categories/${categoryId}/menu-items`],
  });

  const isLoading = categoryLoading || itemsLoading;

  useEffect(() => {
    if (categoryError) {
      toast({
        title: "Error loading category",
        description: "The requested category could not be found.",
        variant: "destructive",
      });
    }
    
    if (itemsError) {
      toast({
        title: "Error loading menu items",
        description: "There was a problem loading the menu items.",
        variant: "destructive",
      });
    }
  }, [categoryError, itemsError, toast]);

  // Add to cart functionality
  const addToCart = (item: MenuItem) => {
    // Get existing cart from localStorage or initialize new one
    const existingCart = localStorage.getItem("cart");
    let cart = existingCart ? JSON.parse(existingCart) : { tableId: null, items: [] };
    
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
    <div className="min-h-screen bg-[#F8F5F2]">
      <section className="py-12 container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h2 
            className="text-3xl font-bold"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            {categoryLoading ? <Skeleton className="h-10 w-40" /> : category?.name}
          </h2>
          <Link href="/menu">
            <button className="text-[#8B4513] hover:text-[#6A340F] transition-colors">
              <ArrowRight className="h-4 w-4 mr-1 inline rotate-180" /> Back to Menu
            </button>
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex flex-col md:flex-row gap-4 p-4 bg-white rounded-lg shadow-sm">
                <Skeleton className="md:w-1/3 h-32 md:h-auto rounded-lg" />
                <div className="md:w-2/3 flex flex-col justify-between">
                  <div>
                    <Skeleton className="h-6 w-3/4 mb-1" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-full mb-1" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : menuItems && menuItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {menuItems.map(item => (
              <div key={item.id} className="flex flex-col md:flex-row gap-4 p-4 bg-white rounded-lg shadow-sm">
                <div className="md:w-1/3 h-32 md:h-auto rounded-lg overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:w-2/3 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h3 
                        className="font-semibold text-lg"
                        style={{ fontFamily: "Cormorant Garamond, serif" }}
                      >
                        {item.name}
                      </h3>
                      <span className="font-medium text-[#8B4513]">${item.price.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{item.description}</p>
                  </div>
                  <button 
                    className="self-start bg-[#8B4513] hover:bg-[#A05C2C] text-white text-sm py-2 px-4 rounded transition-colors duration-300"
                    onClick={() => addToCart(item)}
                  >
                    Add to Order
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500">No menu items found in this category.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default MenuCategoryPage;