import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import { MenuCategory, MenuItem } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const Menu = () => {
  const { toast } = useToast();

  // Fetch menu categories
  const { 
    data: categories, 
    isLoading: categoriesLoading,
    error: categoriesError
  } = useQuery<MenuCategory[]>({
    queryKey: ['/api/categories'],
  });

  useEffect(() => {
    if (categoriesError) {
      toast({
        title: "Error loading menu",
        description: "There was a problem loading the menu categories.",
        variant: "destructive",
      });
    }
  }, [categoriesError, toast]);

  return (
    <section className="py-12 bg-[#F8F5F2]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Our Menu
          </h2>
          <p className="text-gray-700 max-w-2xl mx-auto">
            Explore our carefully crafted menu featuring the finest ingredients and culinary traditions.
          </p>
        </div>
        
        {categoriesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg overflow-hidden shadow-md">
                <Skeleton className="h-48 w-full" />
                <div className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : categories && categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map(category => (
              <Link key={category.id} href={`/menu/category/${category.id}`}>
                <Card className="menu-card cursor-pointer bg-white rounded-lg overflow-hidden shadow-md transition-all duration-300 hover:-translate-y-1">
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={category.imageUrl} 
                      alt={category.name} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/70 flex items-end">
                      <h3 
                        className="text-white text-2xl font-semibold p-4"
                        style={{ fontFamily: "Playfair Display, serif" }}
                      >
                        {category.name}
                      </h3>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <p className="text-gray-700 mb-4">{category.description}</p>
                    <div className="text-[#8B4513] font-medium hover:text-[#6A340F] transition-colors flex items-center">
                      View Selection <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500">No menu categories found.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Menu;
