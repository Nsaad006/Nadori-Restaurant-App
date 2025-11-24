import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import express from "express";
import { setupAuth, hashPassword } from "./auth";
import { 
  insertMenuCategorySchema, 
  insertMenuItemSchema, 
  insertOrderSchema, 
  insertOrderItemSchema,
  insertReservationSchema,
  insertTableSchema,
  insertUserSchema,
  cartSchema
} from "@shared/schema";
import { z } from "zod";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Middleware to parse JSON request bodies
  app.use(express.json());

  // Setup authentication
  setupAuth(app);

  // Authentication middleware
  const authenticate = (req: Request, res: Response, next: Function) => {
    if (req.isAuthenticated()) {
      next();
    } else {
      res.status(401).json({ message: "Authentication required" });
    }
  };

  const adminOnly = async (req: Request, res: Response, next: Function) => {
    if (req.isAuthenticated() && req.user && req.user.isAdmin) {
      next();
    } else if (req.isAuthenticated()) {
      res.status(403).json({ message: "Admin access required" });
    } else {
      res.status(401).json({ message: "Authentication required" });
    }
  };

  // Error handler middleware
  const handleErrors = (handler: Function) => {
    return async (req: Request, res: Response, next: Function) => {
      try {
        await handler(req, res, next);
      } catch (error) {
        if (error instanceof ZodError) {
          const validationError = fromZodError(error);
          res.status(400).json({ 
            message: "Validation error", 
            errors: validationError.details
          });
        } else {
          next(error);
        }
      }
    };
  };

  // Menu Category routes
  app.get("/api/categories", handleErrors(async (_req: Request, res: Response) => {
    const categories = await storage.getMenuCategories();
    res.json(categories);
  }));

  app.get("/api/categories/:id", handleErrors(async (req: Request, res: Response) => {
    const category = await storage.getMenuCategory(parseInt(req.params.id));
    if (category) {
      res.json(category);
    } else {
      res.status(404).json({ message: "Category not found" });
    }
  }));

  app.post("/api/categories", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const data = insertMenuCategorySchema.parse(req.body);
    const category = await storage.createMenuCategory(data);
    res.status(201).json(category);
  }));

  app.put("/api/categories/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const data = insertMenuCategorySchema.partial().parse(req.body);
    const category = await storage.updateMenuCategory(id, data);
    if (category) {
      res.json(category);
    } else {
      res.status(404).json({ message: "Category not found" });
    }
  }));

  app.delete("/api/categories/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const success = await storage.deleteMenuCategory(id);
    if (success) {
      res.status(204).end();
    } else {
      res.status(404).json({ message: "Category not found" });
    }
  }));

  // Menu Item routes
  app.get("/api/menu-items", handleErrors(async (_req: Request, res: Response) => {
    const items = await storage.getMenuItems();
    res.json(items);
  }));

  app.get("/api/categories/:categoryId/menu-items", handleErrors(async (req: Request, res: Response) => {
    const categoryId = parseInt(req.params.categoryId);
    const items = await storage.getMenuItemsByCategoryId(categoryId);
    res.json(items);
  }));

  app.get("/api/menu-items/:id", handleErrors(async (req: Request, res: Response) => {
    const item = await storage.getMenuItem(parseInt(req.params.id));
    if (item) {
      res.json(item);
    } else {
      res.status(404).json({ message: "Menu item not found" });
    }
  }));

  app.post("/api/menu-items", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const data = insertMenuItemSchema.parse(req.body);
    const item = await storage.createMenuItem(data);
    res.status(201).json(item);
  }));

  app.put("/api/menu-items/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const data = insertMenuItemSchema.partial().parse(req.body);
    const item = await storage.updateMenuItem(id, data);
    if (item) {
      res.json(item);
    } else {
      res.status(404).json({ message: "Menu item not found" });
    }
  }));

  app.delete("/api/menu-items/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const success = await storage.deleteMenuItem(id);
    if (success) {
      res.status(204).end();
    } else {
      res.status(404).json({ message: "Menu item not found" });
    }
  }));

  // Table routes
  app.get("/api/tables", handleErrors(async (_req: Request, res: Response) => {
    const tables = await storage.getTables();
    res.json(tables);
  }));

  app.get("/api/tables/:id", handleErrors(async (req: Request, res: Response) => {
    const table = await storage.getTable(parseInt(req.params.id));
    if (table) {
      res.json(table);
    } else {
      res.status(404).json({ message: "Table not found" });
    }
  }));

  app.get("/api/tables/number/:number", handleErrors(async (req: Request, res: Response) => {
    const table = await storage.getTableByNumber(parseInt(req.params.number));
    if (table) {
      res.json(table);
    } else {
      res.status(404).json({ message: "Table not found" });
    }
  }));

  app.post("/api/tables", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const data = insertTableSchema.parse(req.body);
    const table = await storage.createTable(data);
    res.status(201).json(table);
  }));

  app.put("/api/tables/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const data = insertTableSchema.partial().parse(req.body);
    const table = await storage.updateTable(id, data);
    if (table) {
      res.json(table);
    } else {
      res.status(404).json({ message: "Table not found" });
    }
  }));

  // Order routes
  app.get("/api/orders", adminOnly, handleErrors(async (_req: Request, res: Response) => {
    const orders = await storage.getOrders();
    res.json(orders);
  }));

  app.get("/api/orders/:id", handleErrors(async (req: Request, res: Response) => {
    const order = await storage.getOrder(parseInt(req.params.id));
    if (order) {
      const items = await storage.getOrderItems(order.id);
      res.json({ ...order, items });
    } else {
      res.status(404).json({ message: "Order not found" });
    }
  }));
  
  // Dedicated endpoint for order items
  app.get("/api/orders/:id/items", handleErrors(async (req: Request, res: Response) => {
    const orderId = parseInt(req.params.id);
    const orderItems = await storage.getOrderItems(orderId);
    
    if (!orderItems || orderItems.length === 0) {
      return res.status(404).json({ message: "No items found for this order" });
    }
    
    // Format items for the admin dashboard
    const formattedItems = orderItems.map(item => ({
      name: item.name || `Item #${item.menuItemId}`,
      price: item.price,
      quantity: item.quantity
    }));
    
    res.json(formattedItems);
  }));

  app.get("/api/tables/:tableId/orders", handleErrors(async (req: Request, res: Response) => {
    const tableId = parseInt(req.params.tableId);
    const orders = await storage.getOrdersByTableId(tableId);
    res.json(orders);
  }));

  app.post("/api/orders", handleErrors(async (req: Request, res: Response) => {
    const cartData = cartSchema.parse(req.body);
    
    // Calculate total amount
    let totalAmount = 0;
    for (const item of cartData.items) {
      totalAmount += item.price * item.quantity;
    }

    // Apply tax (8.5%)
    totalAmount = parseFloat((totalAmount * 1.085).toFixed(2));

    // Create order
    const orderData = insertOrderSchema.parse({
      tableId: cartData.tableId,
      totalAmount,
      specialInstructions: cartData.specialInstructions,
      status: 'pending'
    });

    const order = await storage.createOrder(orderData);

    // Create order items
    for (const item of cartData.items) {
      await storage.createOrderItem({
        orderId: order.id,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price
      });
    }

    // Get all order items
    const orderItems = await storage.getOrderItems(order.id);

    res.status(201).json({ 
      ...order, 
      items: orderItems,
      orderNumber: `ORD-${order.id.toString().padStart(4, '0')}`
    });
  }));

  app.put("/api/orders/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const data = insertOrderSchema.partial().parse(req.body);
    const order = await storage.updateOrder(id, data);
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: "Order not found" });
    }
  }));

  // Reservation routes
  app.get("/api/reservations", adminOnly, handleErrors(async (_req: Request, res: Response) => {
    const reservations = await storage.getReservations();
    res.json(reservations);
  }));

  app.get("/api/reservations/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const reservation = await storage.getReservation(parseInt(req.params.id));
    if (reservation) {
      res.json(reservation);
    } else {
      res.status(404).json({ message: "Reservation not found" });
    }
  }));

  app.post("/api/reservations", handleErrors(async (req: Request, res: Response) => {
    try {
      // Log what we received for debugging
      console.log("Received reservation request:", req.body);
      
      // Explicitly extract the fields from the request body to match schema
      const reservationData = {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        guests: Number(req.body.guests),
        date: new Date(req.body.date),
        specialRequests: req.body.specialRequests,
        status: req.body.status || "pending"  // Provide default if missing
      };
      
      // Validate with schema
      const data = insertReservationSchema.parse(reservationData);
      
      // Create the reservation
      const reservation = await storage.createReservation(data);
      
      // Send success response
      res.status(201).json(reservation);
    } catch (error) {
      console.error("Reservation creation error:", error);
      throw error; // Let the error handler in handleErrors function handle it
    }
  }));

  app.put("/api/reservations/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const data = insertReservationSchema.partial().parse(req.body);
    const reservation = await storage.updateReservation(id, data);
    if (reservation) {
      res.json(reservation);
    } else {
      res.status(404).json({ message: "Reservation not found" });
    }
  }));

  // User Management Routes
  app.get("/api/users", adminOnly, handleErrors(async (_req: Request, res: Response) => {
    const users = await storage.getUsers();
    res.json(users);
  }));

  app.get("/api/users/role/:role", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const role = req.params.role;
    const users = await storage.getUsersByRole(role);
    res.json(users);
  }));

  app.get("/api/users/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const user = await storage.getUser(parseInt(req.params.id));
    if (user) {
      // Don't send the password in the response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  }));

  app.post("/api/users", adminOnly, handleErrors(async (req: Request, res: Response) => {
    // Check if the current user is trying to create an admin user
    if (req.body.isAdmin === true && req.user && !req.user.isAdmin) {
      return res.status(403).json({ message: "Only admins can create admin users" });
    }

    const data = insertUserSchema.parse(req.body);
    
    // Hash the password before creating the user
    data.password = await hashPassword(data.password);
    
    const user = await storage.createUser(data);
    
    // Don't send the password in the response
    const { password, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  }));

  app.put("/api/users/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const targetUser = await storage.getUser(id);
    
    // Check if the target user exists
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Check if a non-admin user is trying to modify an admin user
    if (targetUser.isAdmin && req.user && !req.user.isAdmin) {
      return res.status(403).json({ message: "Only admins can modify admin users" });
    }
    
    // Check if a non-admin user is trying to grant admin privileges
    if (req.body.isAdmin === true && req.user && !req.user.isAdmin) {
      return res.status(403).json({ message: "Only admins can grant admin privileges" });
    }
    
    const data = insertUserSchema.partial().parse(req.body);
    
    // If password is being updated, hash it first
    if (data.password) {
      data.password = await hashPassword(data.password);
    }
    
    const user = await storage.updateUser(id, data);
    
    if (user) {
      // Don't send the password in the response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  }));

  app.delete("/api/users/:id", adminOnly, handleErrors(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const targetUser = await storage.getUser(id);
    
    // Check if the target user exists
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Check if a non-admin user is trying to delete an admin user
    if (targetUser.isAdmin && req.user && !req.user.isAdmin) {
      return res.status(403).json({ message: "Only admins can delete admin users" });
    }
    
    const success = await storage.deleteUser(id);
    if (success) {
      res.status(204).end();
    } else {
      res.status(404).json({ message: "User not found" });
    }
  }));

  const httpServer = createServer(app);

  return httpServer;
}
