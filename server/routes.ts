
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";
import passport from "passport";
import { Strategy as DiscordStrategy } from "passport-discord";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

// Path configuration for Kamatera Hosting
const DRIVE_X_PATH = process.env.DRIVE_X_PATH || path.join(process.cwd(), "uploads", "DriveX");
const GALLERY_PATH = process.env.GALLERY_PATH || path.join(process.cwd(), "uploads", "Gallery");

// Helper to get correct directory for a category
const getDirForCategory = (category: string) => {
  return category === 'photo' ? GALLERY_PATH : DRIVE_X_PATH;
};

// Ensure directories exist
[DRIVE_X_PATH, GALLERY_PATH].forEach(dir => {
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {
      console.error(`Warning: Could not create directory ${dir}. Ensure the path is correct and accessible.`);
    }
  }
});

// Configure multer for file storage - although uploads are disabled, we keep the config for consistency
const storageConfig = multer.diskStorage({
  destination: (req, file, cb) => {
    const category = req.body.category || 'document';
    cb(null, getDirForCategory(category));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ 
  storage: storageConfig,
  limits: { fileSize: 50 * 1024 * 1024 }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session middleware
  app.use(
    session({
      store: new PostgresSessionStore({ conObject: { connectionString: process.env.DATABASE_URL } }),
      secret: process.env.SESSION_SECRET || "flying-studio-secret",
      resave: false,
      saveUninitialized: false,
      cookie: { secure: process.env.NODE_ENV === "production" },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  if (process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET) {
    passport.use(
      new DiscordStrategy(
        {
          clientID: process.env.DISCORD_CLIENT_ID,
          clientSecret: process.env.DISCORD_CLIENT_SECRET,
          callbackURL: "/api/auth/discord/callback",
          scope: ["identify"],
        },
        async (accessToken: string, refreshToken: string, profile: any, done: any) => {
          try {
            let user = await storage.getUserByDiscordId(profile.id);
            if (!user) {
              user = await storage.createUser({
                discordId: profile.id,
                username: profile.username,
                avatar: profile.avatar,
                accessToken,
                refreshToken,
              });
            } else {
              user = await storage.updateUser(user.id, {
                username: profile.username,
                avatar: profile.avatar,
                accessToken,
                refreshToken,
              });
            }
            return done(null, user);
          } catch (err) {
            return done(err);
          }
        }
      )
    );
  }

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth routes
  app.get("/api/auth/discord", passport.authenticate("discord"));
  app.get(
    "/api/auth/discord/callback",
    passport.authenticate("discord", { failureRedirect: "/" }),
    (req, res) => res.redirect("/")
  );
  app.get("/api/auth/me", (req, res) => res.json(req.user || null));
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ success: false });
      res.json({ success: true });
    });
  });

  // Get all files (optionally filtered by category)
  app.get(api.files.list.path, async (req, res) => {
    const category = req.query.category as string | undefined;
    const files = await storage.getFiles(category);
    res.json(files);
  });

  // Upload a file - Disabled but keeping logic for when user runs locally
  app.post(api.files.upload.path, upload.single('file'), async (req, res) => {
    return res.status(403).json({ message: "Uploads are disabled on this instance. Please sync files locally on the server host." });
  });

  // Download a file
  app.get(api.files.download.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const file = await storage.getFile(id);

      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      const categoryDir = getDirForCategory(file.category);
      const filePath = path.join(categoryDir, file.fileName);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "Physical file not found" });
      }

      res.download(filePath, file.originalName);
    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ message: "Download failed" });
    }
  });

  // Delete a file
  app.delete(api.files.delete.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const file = await storage.getFile(id);

      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      await storage.deleteFile(id);

      const categoryDir = getDirForCategory(file.category);
      const filePath = path.join(categoryDir, file.fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      res.status(204).end();
    } catch (error) {
      console.error('Delete error:', error);
      res.status(500).json({ message: "Delete failed" });
    }
  });

  // Seed database with sample files if empty
  const existingFiles = await storage.getFiles();
  if (existingFiles.length === 0) {
    // Seed gallery image if it exists in Gallery path
    const gatewayPath = path.join(GALLERY_PATH, 'gateway2000.png');
    if (fs.existsSync(gatewayPath)) {
      const stats = fs.statSync(gatewayPath);
      await storage.createFile({
        fileName: 'gateway2000.png',
        originalName: 'Gateway 2000.png',
        mimeType: 'image/png',
        size: stats.size,
        category: 'photo'
      });
      console.log('Seeded database with gallery file');
    }
  }

  return httpServer;
}
