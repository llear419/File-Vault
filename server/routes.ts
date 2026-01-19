
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Configure multer for file storage
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + '-' + file.originalname);
    }
  }),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Get all files (optionally filtered by category)
  app.get(api.files.list.path, async (req, res) => {
    const category = req.query.category as string | undefined;
    const files = await storage.getFiles(category);
    res.json(files);
  });

  // Upload a file
  app.post(api.files.upload.path, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const category = req.body.category || 'document';
      
      const fileData = {
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        category: category,
      };

      const newFile = await storage.createFile(fileData);
      res.status(201).json(newFile);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: "Upload failed" });
    }
  });

  // Download a file
  app.get(api.files.download.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const file = await storage.getFile(id);

      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      const filePath = path.join(UPLOADS_DIR, file.fileName);
      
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

      // Remove from DB
      await storage.deleteFile(id);

      // Remove from filesystem
      const filePath = path.join(UPLOADS_DIR, file.fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      res.status(204).end();
    } catch (error) {
      console.error('Delete error:', error);
      res.status(500).json({ message: "Delete failed" });
    }
  });

  // Seed database with sample file if empty
  const existingFiles = await storage.getFiles();
  if (existingFiles.length === 0) {
    const sampleFilePath = path.join(UPLOADS_DIR, 'sample.txt');
    if (fs.existsSync(sampleFilePath)) {
      const stats = fs.statSync(sampleFilePath);
      await storage.createFile({
        fileName: 'sample.txt',
        originalName: 'Welcome Guide.txt',
        mimeType: 'text/plain',
        size: stats.size,
        category: 'document'
      });
    }

    // Seed gallery image
    const gatewayPath = path.join(UPLOADS_DIR, 'gateway2000.png');
    if (fs.existsSync(gatewayPath)) {
      const stats = fs.statSync(gatewayPath);
      await storage.createFile({
        fileName: 'gateway2000.png',
        originalName: 'Gateway 2000.png',
        mimeType: 'image/png',
        size: stats.size,
        category: 'photo'
      });
      console.log('Seeded database with sample files');
    }
  }

  return httpServer;
}
