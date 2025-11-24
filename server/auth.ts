import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import createMemoryStore from "memorystore";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  const MemoryStore = createMemoryStore(session);
  
  const sessionSettings: session.SessionOptions = {
    secret: "restaurant-app-secret-key",
    resave: false,
    saveUninitialized: false,
    store: new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Create admin user if it doesn't exist yet
  createDefaultAdmin();

  // Auth routes
  app.post("/api/login", (req, res, next) => {
    if (!req.body.username || !req.body.password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    passport.authenticate("local", (err: any, user: Express.User | false, info: any) => {
      if (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "An error occurred during login" });
      }
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      req.logIn(user, (err) => {
        if (err) {
          console.error("Session error:", err);
          return res.status(500).json({ message: "An error occurred while creating your session" });
        }
        return res.status(200).json(user);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });
}

async function createDefaultAdmin() {
  try {
    // Check if admin user already exists
    const existingAdmin = await storage.getUserByUsername("admin");
    if (!existingAdmin) {
      // Create default admin user
      await storage.createUser({
        username: "admin",
        password: await hashPassword("admin123"), // You should change this password
        role: "admin",
        isActive: true,
        isAdmin: true
      });
      console.log("Default admin user created");
    }
    
    // Create default manager if not exists
    const existingManager = await storage.getUserByUsername("manager");
    if (!existingManager) {
      await storage.createUser({
        username: "manager",
        password: await hashPassword("manager123"),
        role: "manager",
        isActive: true,
        isAdmin: false
      });
      console.log("Default manager user created");
    }
    
    // Create default waiter if not exists
    const existingWaiter = await storage.getUserByUsername("waiter");
    if (!existingWaiter) {
      await storage.createUser({
        username: "waiter",
        password: await hashPassword("waiter123"),
        role: "waiter",
        isActive: true,
        isAdmin: false
      });
      console.log("Default waiter user created");
    }
    
    // Create default kitchen staff if not exists
    const existingKitchen = await storage.getUserByUsername("kitchen");
    if (!existingKitchen) {
      await storage.createUser({
        username: "kitchen",
        password: await hashPassword("kitchen123"),
        role: "kitchen",
        isActive: true,
        isAdmin: false
      });
      console.log("Default kitchen user created");
    }
    
    // Create default cashier if not exists
    const existingCashier = await storage.getUserByUsername("cashier");
    if (!existingCashier) {
      await storage.createUser({
        username: "cashier",
        password: await hashPassword("cashier123"),
        role: "cashier",
        isActive: true,
        isAdmin: false
      });
      console.log("Default cashier user created");
    }
  } catch (error) {
    console.error("Error creating default users:", error);
  }
}