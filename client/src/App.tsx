import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Menu from "@/pages/menu";
import MenuCategoryPage from "@/pages/menu-category";
import Order from "@/pages/order";
import LoginPage from "@/pages/login";
import AdminDashboard from "@/pages/admin-dashboard";
import Reservations from "@/pages/reservations";
import TableOrder from "@/pages/table-order";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { useState, useEffect } from "react";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/protected-route";

function App() {
  const [tableId, setTableId] = useState<number | null>(null);

  // Check for table ID in URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    if (tableParam) {
      const tableNumber = parseInt(tableParam);
      if (!isNaN(tableNumber)) {
        setTableId(tableNumber);
      }
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <div className="flex flex-col min-h-screen">
          <Header tableId={tableId} />
          <main className="flex-grow">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/menu" component={Menu} />
              <Route path="/menu/category/:categoryId">
                {(params) => <MenuCategoryPage />}
              </Route>
              <Route path="/order" component={Order} />
              <Route path="/login" component={LoginPage} />
              <ProtectedRoute path="/admin" component={AdminDashboard} adminOnly={true} />
              <Route path="/reservations" component={Reservations} />
              <Route path="/table/:tableId">
                {(params) => <TableOrder tableId={parseInt(params.tableId)} />}
              </Route>
              <Route component={NotFound} />
            </Switch>
          </main>
          <Footer />
        </div>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
