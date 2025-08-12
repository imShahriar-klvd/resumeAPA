const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "resume.json");

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static("front"));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

function loadResume() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      console.log("resume.json not found, creating default structure");
      const defaultResume = {
        personal: {
          firstName: "",
          lastName: "",
          title: "",
          email: "",
          phone: "",
          github: "",
          summary: ""
        },
        skills: [],
        experience: [],
        education: []
      };
      saveResume(defaultResume);
      return defaultResume;
    }
    
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading resume.json:", err);
    return { error: "Failed to load resume data" };
  }
}

function saveResume(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error writing resume.json:", err);
    return false;
  }
}

function validateResumeData(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: "Invalid data format" };
  }
  return { valid: true };
}

app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get("/api/resume", (req, res) => {
  try {
    const resume = loadResume();
    if (resume.error) {
      return res.status(500).json({ error: resume.error });
    }
    res.json(resume);
  } catch (error) {
    console.error("Error in GET /api/resume:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/resume", (req, res) => {
  try {
    const newResume = req.body;
    const validation = validateResumeData(newResume);
    
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    
    const success = saveResume(newResume);
    if (!success) {
      return res.status(500).json({ error: "Failed to save resume" });
    }
    
    res.status(201).json({ 
      message: "Resume created successfully",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error in POST /api/resume:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/resume", (req, res) => {
  try {
    const current = loadResume();
    if (current.error) {
      return res.status(500).json({ error: current.error });
    }
    
    const updated = { ...current, ...req.body };
    const validation = validateResumeData(updated);
    
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    
    const success = saveResume(updated);
    if (!success) {
      return res.status(500).json({ error: "Failed to update resume" });
    }
    
    res.json({ 
      message: "Resume updated successfully",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error in PUT /api/resume:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/resume", (req, res) => {
  try {
    const keyToDelete = req.body.key;
    if (!keyToDelete) {
      return res.status(400).json({ error: "Key to delete is required" });
    }
    
    const current = loadResume();
    if (current.error) {
      return res.status(500).json({ error: current.error });
    }
    
    if (!(keyToDelete in current)) {
      return res.status(404).json({ error: `Key '${keyToDelete}' not found` });
    }
    
    delete current[keyToDelete];
    const success = saveResume(current);
    
    if (!success) {
      return res.status(500).json({ error: "Failed to delete key" });
    }
    
    res.json({ 
      message: `Key '${keyToDelete}' deleted successfully`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error in DELETE /api/resume:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/resume/:section", (req, res) => {
  try {
    const section = req.params.section;
    const resume = loadResume();
    
    if (resume.error) {
      return res.status(500).json({ error: resume.error });
    }
    
    if (!(section in resume)) {
      return res.status(404).json({ error: `Section '${section}' not found` });
    }
    
    res.json(resume[section]);
  } catch (error) {
    console.error(`Error in GET /api/resume/${req.params.section}:`, error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/resume/:section", (req, res) => {
  try {
    const section = req.params.section;
    const current = loadResume();
    
    if (current.error) {
      return res.status(500).json({ error: current.error });
    }
    
    if (!(section in current)) {
      return res.status(404).json({ error: `Section '${section}' not found` });
    }
    
    current[section] = req.body;
    const success = saveResume(current);
    
    if (!success) {
      return res.status(500).json({ error: "Failed to update section" });
    }
    
    res.json({ 
      message: `Section '${section}' updated successfully`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(`Error in PUT /api/resume/${req.params.section}:`, error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);  
});
