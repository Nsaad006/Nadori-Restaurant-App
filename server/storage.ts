import {
  menuCategories,
  menuItems,
  tables,
  orders,
  orderItems,
  reservations,
  users,
  type MenuCategory,
  type InsertMenuCategory,
  type MenuItem,
  type InsertMenuItem,
  type Table,
  type InsertTable,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Reservation,
  type InsertReservation,
  type User,
  type InsertUser,
} from "@shared/schema";

// Storage interface
export interface IStorage {
  // Menu Categories
  getMenuCategories(): Promise<MenuCategory[]>;
  getMenuCategory(id: number): Promise<MenuCategory | undefined>;
  createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory>;
  updateMenuCategory(id: number, category: Partial<InsertMenuCategory>): Promise<MenuCategory | undefined>;
  deleteMenuCategory(id: number): Promise<boolean>;

  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByCategoryId(categoryId: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: number): Promise<boolean>;

  // Tables
  getTables(): Promise<Table[]>;
  getTable(id: number): Promise<Table | undefined>;
  getTableByNumber(number: number): Promise<Table | undefined>;
  createTable(table: InsertTable): Promise<Table>;
  updateTable(id: number, table: Partial<InsertTable>): Promise<Table | undefined>;
  deleteTable(id: number): Promise<boolean>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  getOrdersByTableId(tableId: number): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: number, order: Partial<InsertOrder>): Promise<Order | undefined>;
  deleteOrder(id: number): Promise<boolean>;

  // Order Items
  getOrderItems(orderId: number): Promise<OrderItem[]>;
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;
  deleteOrderItem(id: number): Promise<boolean>;

  // Reservations
  getReservations(): Promise<Reservation[]>;
  getReservation(id: number): Promise<Reservation | undefined>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: number, reservation: Partial<InsertReservation>): Promise<Reservation | undefined>;
  deleteReservation(id: number): Promise<boolean>;

  // User Management
  getUser(id: number): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  getUsersByRole(role: string): Promise<User[]>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private menuCategories: Map<number, MenuCategory>;
  private menuItems: Map<number, MenuItem>;
  private tables: Map<number, Table>;
  private orders: Map<number, Order>;
  private orderItems: Map<number, OrderItem>;
  private reservations: Map<number, Reservation>;
  private users: Map<number, User>;

  private categoryId: number = 1;
  private menuItemId: number = 1;
  private tableId: number = 1;
  private orderId: number = 1;
  private orderItemId: number = 1;
  private reservationId: number = 1;
  private userId: number = 1;

  constructor() {
    this.menuCategories = new Map();
    this.menuItems = new Map();
    this.tables = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.reservations = new Map();
    this.users = new Map();

    // Initialize with sample data
    this.initializeData();
  }

  private async initializeData() {
    // Create categories
    const appetizers = await this.createMenuCategory({
      name: "Appetizers",
      description: "Start your culinary journey with our selection of exquisite appetizers.",
      imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
    });

    const mainCourses = await this.createMenuCategory({
      name: "Main Courses",
      description: "Indulge in our chef's signature main dishes prepared with the finest ingredients.",
      imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
    });

    const desserts = await this.createMenuCategory({
      name: "Desserts",
      description: "Complete your meal with our decadent selection of desserts and sweet treats.",
      imageUrl: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
    });

    const beverages = await this.createMenuCategory({
      name: "Beverages",
      description: "Explore our curated selection of fine wines, craft cocktails, and refreshing drinks.",
      imageUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
    });

    const specials = await this.createMenuCategory({
      name: "Chef's Specials",
      description: "Discover our chef's innovative creations and seasonal specialties.",
      imageUrl: "https://images.unsplash.com/photo-1564436872-f6d81182df12?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
    });

    // Create menu items
    // Appetizers
    await this.createMenuItem({
      name: "Truffle Arancini",
      description: "Crispy risotto balls infused with truffle oil, stuffed with mozzarella and served with truffle aioli.",
      price: 14.0,
      categoryId: appetizers.id,
      imageUrl: "https://images.unsplash.com/photo-1541014741259-de529411b96a?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80"
    });

    await this.createMenuItem({
      name: "Tuna Tartare",
      description: "Fresh ahi tuna diced and mixed with avocado, cucumber, and citrus soy dressing, served with wonton crisps.",
      price: 18.0,
      categoryId: appetizers.id,
      imageUrl: "https://images.unsplash.com/photo-1574484284002-952d92456975?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80"
    });

    await this.createMenuItem({
      name: "Burrata Salad",
      description: "Creamy burrata cheese with heirloom tomatoes, basil, aged balsamic reduction and extra virgin olive oil.",
      price: 16.0,
      categoryId: appetizers.id,
      imageUrl: "https://images.unsplash.com/photo-1553163147-622ab57be1c7?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80"
    });

    await this.createMenuItem({
      name: "Grilled Octopus",
      description: "Tender octopus charred to perfection, served with fingerling potatoes, preserved lemon, and smoked paprika oil.",
      price: 19.0,
      categoryId: appetizers.id,
      imageUrl: "https://images.unsplash.com/photo-1559054663-e8d23213f55c?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80"
    });

    // Main courses
    await this.createMenuItem({
      name: "Filet Mignon",
      description: "Prime beef tenderloin, truffle mashed potatoes, seasonal vegetables, and red wine reduction.",
      price: 42.0,
      categoryId: mainCourses.id,
      imageUrl: "https://images.unsplash.com/photo-1558030006-450675393462?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80"
    });

    await this.createMenuItem({
      name: "Pan-Seared Salmon",
      description: "Wild-caught salmon with lemon herb risotto, asparagus, and citrus beurre blanc.",
      price: 34.0,
      categoryId: mainCourses.id,
      imageUrl: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80"
    });

    // Create tables
    for (let i = 1; i <= 20; i++) {
      await this.createTable({
        number: i,
        seats: i % 5 === 0 ? 8 : i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 2,
        isAvailable: true
      });
    }

    // Admin user will be created by auth.ts
  }

  // Menu Categories
  async getMenuCategories(): Promise<MenuCategory[]> {
    return Array.from(this.menuCategories.values());
  }

  async getMenuCategory(id: number): Promise<MenuCategory | undefined> {
    return this.menuCategories.get(id);
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const id = this.categoryId++;
    const newCategory: MenuCategory = { ...category, id };
    this.menuCategories.set(id, newCategory);
    return newCategory;
  }

  async updateMenuCategory(id: number, category: Partial<InsertMenuCategory>): Promise<MenuCategory | undefined> {
    const existingCategory = this.menuCategories.get(id);
    if (!existingCategory) return undefined;

    const updatedCategory = { ...existingCategory, ...category };
    this.menuCategories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteMenuCategory(id: number): Promise<boolean> {
    return this.menuCategories.delete(id);
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async getMenuItemsByCategoryId(categoryId: number): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(item => item.categoryId === categoryId);
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = this.menuItemId++;
    const newItem: MenuItem = { ...item, id };
    this.menuItems.set(id, newItem);
    return newItem;
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const existingItem = this.menuItems.get(id);
    if (!existingItem) return undefined;

    const updatedItem = { ...existingItem, ...item };
    this.menuItems.set(id, updatedItem);
    return updatedItem;
  }

  async deleteMenuItem(id: number): Promise<boolean> {
    return this.menuItems.delete(id);
  }

  // Tables
  async getTables(): Promise<Table[]> {
    return Array.from(this.tables.values());
  }

  async getTable(id: number): Promise<Table | undefined> {
    return this.tables.get(id);
  }

  async getTableByNumber(number: number): Promise<Table | undefined> {
    return Array.from(this.tables.values()).find(table => table.number === number);
  }

  async createTable(table: InsertTable): Promise<Table> {
    const id = this.tableId++;
    // Ensure all required fields are properly set
    const newTable: Table = { 
      id,
      number: table.number,
      seats: table.seats,
      // Make sure isAvailable is a boolean and not undefined
      isAvailable: table.isAvailable !== undefined ? table.isAvailable : true 
    };
    this.tables.set(id, newTable);
    return newTable;
  }

  async updateTable(id: number, table: Partial<InsertTable>): Promise<Table | undefined> {
    const existingTable = this.tables.get(id);
    if (!existingTable) return undefined;

    const updatedTable = { ...existingTable, ...table };
    this.tables.set(id, updatedTable);
    return updatedTable;
  }

  async deleteTable(id: number): Promise<boolean> {
    return this.tables.delete(id);
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrder(id: number): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrdersByTableId(tableId: number): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.tableId === tableId);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = this.orderId++;
    const now = new Date();
    const estimatedReadyTime = new Date(now.getTime() + 20 * 60000); // 20 minutes from now
    
    // Explicitly set the status to handle the type issue
    let status: string = "pending";
    if (order.status && typeof order.status === "string") {
      status = order.status;
    }
    
    // Create properly typed order with all required fields
    const newOrder: Order = { 
      id,
      tableId: order.tableId,
      status: status,
      totalAmount: order.totalAmount,
      specialInstructions: order.specialInstructions ?? null, // Ensure specialInstructions is not undefined
      createdAt: now,
      estimatedReadyTime
    };
    
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrder(id: number, order: Partial<InsertOrder>): Promise<Order | undefined> {
    const existingOrder = this.orders.get(id);
    if (!existingOrder) return undefined;

    const updatedOrder = { ...existingOrder, ...order };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async deleteOrder(id: number): Promise<boolean> {
    return this.orders.delete(id);
  }

  // Order Items
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    const items = Array.from(this.orderItems.values()).filter(item => item.orderId === orderId);
    
    // Add name property from menu items
    return Promise.all(items.map(async (item) => {
      const menuItem = await this.getMenuItem(item.menuItemId);
      return {
        ...item,
        name: menuItem?.name || `Item #${item.menuItemId}`
      };
    }));
  }

  async createOrderItem(item: InsertOrderItem): Promise<OrderItem> {
    const id = this.orderItemId++;
    const newItem: OrderItem = { ...item, id };
    this.orderItems.set(id, newItem);
    return newItem;
  }

  async deleteOrderItem(id: number): Promise<boolean> {
    return this.orderItems.delete(id);
  }

  // Reservations
  async getReservations(): Promise<Reservation[]> {
    return Array.from(this.reservations.values());
  }

  async getReservation(id: number): Promise<Reservation | undefined> {
    return this.reservations.get(id);
  }

  async createReservation(reservation: InsertReservation): Promise<Reservation> {
    const id = this.reservationId++;
    
    // Ensure all required fields are present with correct types
    const newReservation: Reservation = {
      id,
      name: reservation.name,
      email: reservation.email,
      phone: reservation.phone,
      guests: Number(reservation.guests),
      date: new Date(reservation.date),
      // Use null instead of undefined for specialRequests to match schema
      specialRequests: reservation.specialRequests ?? null,
      // Ensure status is always set
      status: reservation.status || "pending"
    };
    
    console.log("Creating reservation:", newReservation);
    this.reservations.set(id, newReservation);
    return newReservation;
  }

  async updateReservation(id: number, reservation: Partial<InsertReservation>): Promise<Reservation | undefined> {
    const existingReservation = this.reservations.get(id);
    if (!existingReservation) return undefined;

    // If date is being updated, ensure it's a Date object
    let updatedDate = existingReservation.date;
    if (reservation.date) {
      updatedDate = new Date(reservation.date);
    }

    // Create a properly typed updated reservation
    const updatedReservation: Reservation = {
      ...existingReservation,
      name: reservation.name ?? existingReservation.name,
      email: reservation.email ?? existingReservation.email,
      phone: reservation.phone ?? existingReservation.phone,
      guests: reservation.guests !== undefined ? Number(reservation.guests) : existingReservation.guests,
      date: updatedDate,
      // Ensure specialRequests is null or string, never undefined
      specialRequests: reservation.specialRequests ?? existingReservation.specialRequests,
      status: reservation.status ?? existingReservation.status
    };
    
    this.reservations.set(id, updatedReservation);
    return updatedReservation;
  }

  async deleteReservation(id: number): Promise<boolean> {
    return this.reservations.delete(id);
  }

  // User Management
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.userId++;
    // Create properly typed user with default values where needed
    const newUser: User = { 
      id,
      username: user.username,
      password: user.password,
      role: user.role || 'waiter',
      isActive: user.isActive !== false,
      // Default to false if isAdmin is not provided
      isAdmin: user.isAdmin === true
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) return undefined;

    // Create a properly typed updated user
    const updatedUser: User = {
      ...existingUser,
      username: user.username ?? existingUser.username,
      password: user.password ?? existingUser.password,
      role: user.role ?? existingUser.role,
      isActive: user.isActive !== undefined ? user.isActive : existingUser.isActive,
      isAdmin: user.isAdmin !== undefined ? user.isAdmin : existingUser.isAdmin
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: number): Promise<boolean> {
    return this.users.delete(id);
  }
}

export const storage = new MemStorage();
