import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// In-Memory / File-based Database Persistence
const DB_FILE = path.join(process.cwd(), "db.json");

interface DBState {
  users: any[];
  resumes: any[];
  folders: any[];
  feedbacks: any[];
  announcements: any[];
  logs: any[];
  settings: {
    siteName: string;
    allowRegistrations: boolean;
    maintenanceMode: boolean;
    defaultPlanLimit: number;
    proFeaturesEnabled: boolean;
  };
}

// Load DB
function loadDB(): DBState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading database file, using defaults:", error);
  }

  // Default database state if none exists
  const defaults: DBState = {
    users: [
      {
        id: "usr_admin",
        name: "Haseeb Admin",
        email: "admin@haseebresumepro.com",
        password: "admin123", // simplified password for demonstration
        role: "admin",
        isVerified: true,
        joinedAt: new Date().toISOString(),
        plan: "Enterprise",
        status: "active"
      },
      {
        id: "usr_haseeb",
        name: "Haseeb Premium",
        email: "haseeb@resumepro.com",
        password: "haseeb123",
        role: "user",
        isVerified: true,
        joinedAt: new Date().toISOString(),
        plan: "Pro",
        status: "active"
      },
      {
        id: "usr_free",
        name: "Regular User",
        email: "user@resumepro.com",
        password: "user123",
        role: "user",
        isVerified: true,
        joinedAt: new Date().toISOString(),
        plan: "Free",
        status: "active"
      }
    ],
    folders: [
      { id: "fld_1", userId: "usr_haseeb", name: "Software Engineer Applications", createdAt: new Date().toISOString() },
      { id: "fld_2", userId: "usr_haseeb", name: "Executive Leadership", createdAt: new Date().toISOString() }
    ],
    resumes: [
      {
        id: "res_sample_haseeb",
        userId: "usr_haseeb",
        title: "Haseeb - Lead Full Stack Engineer (Sample)",
        folderId: "fld_1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        templateId: "developer",
        settings: {
          fontFamily: "Space Grotesk",
          fontSize: "medium",
          colorTheme: "Midnight Gold",
          accentColor: "#F59E0B",
          spacing: "normal",
          pageMargins: "normal",
          layoutMode: "split",
          profilePhotoVisible: true,
          sectionOrder: ["personal", "summary", "experience", "education", "skills", "projects", "certifications", "interests"]
        },
        personalInfo: {
          fullName: "Haseeb Ahmad",
          jobTitle: "Lead Full Stack Software Engineer",
          email: "haseeb.ahmad@example.com",
          phone: "+1 (555) 019-2834",
          location: "San Francisco, CA",
          website: "https://haseebcodes.dev",
          linkedin: "linkedin.com/in/haseeb-resume-builder",
          github: "github.com/haseeb-codes",
          profilePhoto: ""
        },
        summary: "Dynamic and results-driven Lead Software Engineer with 8+ years of expertise in architecting high-performance cloud applications, scalable microservices, and interactive modern user experiences. Recognized for leading high-velocity engineering teams, implementing resilient full-stack systems, and engineering real-time data visualizers. Expert in React, Node.js, TypeScript, Go, PostgreSQL, and cloud-native serverless infrastructures.",
        objective: "To secure a challenging leadership position in a world-class technology company where I can drive engineering excellence, build premium products, and foster a culture of innovative developer systems.",
        workExperience: [
          {
            id: "work_1",
            company: "InnovateTech Global",
            position: "Lead Software Architect",
            startDate: "2023-01",
            endDate: "",
            current: true,
            location: "San Francisco, CA",
            description: "• Architected high-concurrency microservices layer using Node.js and TypeScript, reducing system latency by 32% and scaling to 150k active WebSocket sessions.\n• Spearheaded the migration of legacy visual portals to modern Tailwind CSS and React 18, enhancing user retention by 22%.\n• Built and automated full-stack CI/CD deployment workflows, delivering robust and secure releases and slashing build failure rates to under 0.5%."
          },
          {
            id: "work_2",
            company: "CoreCloud Systems",
            position: "Senior Full Stack Developer",
            startDate: "2020-05",
            endDate: "2022-12",
            current: false,
            location: "Boston, MA",
            description: "• Engineered interactive responsive control dashboards supporting multi-tenant metrics visualization and automated CSV/PDF report downloads.\n• Integrated advanced machine learning models via private API gateways, optimizing client recommendation feeds with 94% user accuracy ratings.\n• Mentored a team of 5 junior developers, organizing weekly tech shares and establishing modern linting and strict TypeScript type-checking standards."
          }
        ],
        education: [
          {
            id: "edu_1",
            institution: "Stanford University",
            degree: "Master of Science",
            fieldOfStudy: "Computer Science & Engineering",
            startDate: "2018-09",
            endDate: "2020-05",
            current: false,
            location: "Stanford, CA",
            gpa: "3.9",
            description: "Specialized in distributed systems and advanced web architectures."
          }
        ],
        skills: [
          { id: "sk_1", name: "React & Next.js", level: 95 },
          { id: "sk_2", name: "Node.js & Express", level: 90 },
          { id: "sk_3", name: "TypeScript / ES6+", level: 92 },
          { id: "sk_4", name: "PostgreSQL & Redis", level: 85 },
          { id: "sk_5", name: "Cloud Architecture (GCP/AWS)", level: 80 }
        ],
        technicalSkills: [
          { id: "tech_1", category: "Languages", skills: "TypeScript, JavaScript, Python, Go, SQL, HTML5, CSS3" },
          { id: "tech_2", category: "Frameworks & Libs", skills: "React, Express, Tailwind CSS, Fastify, GSAP, Recharts, Three.js" }
        ],
        languages: [
          { id: "lang_1", name: "English", proficiency: "Fluent" },
          { id: "lang_2", name: "Spanish", proficiency: "Professional" }
        ],
        certifications: [
          { id: "cert_1", name: "Google Cloud Professional Cloud Architect", issuer: "Google Cloud", issueDate: "2024-03", expirationDate: "2026-03", credentialId: "GCP-PCA-9382" }
        ],
        awards: [
          { id: "aw_1", title: "Global Dev Hackathon Winner", issuer: "TechCrunch", date: "2023-10", description: "Awarded 1st place among 400+ teams for architecting an real-time emergency responder platform." }
        ],
        projects: [
          { id: "proj_1", title: "Enterprise Real-time Workspace", role: "Solo Creator", startDate: "2024-01", endDate: "", current: true, url: "https://realtime.haseebcodes.dev", description: "Built collaborative 3D workspace with canvas synchronization, custom layouts, and offline availability." }
        ],
        publications: [],
        internships: [],
        volunteerExperience: [],
        references: [],
        hobbies: ["Tech Blogging", "Sailing", "Open Source Contribution"],
        interests: ["Generative AI", "Distributed DBs", "User Interface Design"],
        portfolioUrl: "https://haseebcodes.dev",
        customSections: [
          {
            id: "cust_1",
            heading: "Patents & Inventions",
            items: [
              { id: "cust_itm_1", title: "System for distributed JSON tree synchronization", subtitle: "US Patent Office", date: "2025-01", description: "Developed a conflict-free replicated data structure optimized for fast rendering in modern mobile and web frames." }
            ]
          }
        ],
        atsScore: {
          score: 88,
          atsGrade: "B",
          feedback: [
            "Excellent active verb utilization in your InnovationTech experience.",
            "Formatting is structured and margins are well proportioned.",
            "Consider adding more metrics-driven achievements (e.g. '% increase in speed', '$ saved') to your CoreCloud developer bullets."
          ],
          grammarIssues: [],
          suggestedKeywords: ["Docker", "Kubernetes", "GraphQL", "CI/CD Orchestration"],
          optimizedSummary: ""
        }
      }
    ],
    feedbacks: [
      { id: "fb_1", name: "Sophia Martinez", email: "sophia@example.com", message: "Haseeb Resume Builder has completely changed how I build my portfolios. The templates look extremely luxury, and PDF downloading is super clean!", status: "read", createdAt: new Date().toISOString() },
      { id: "fb_2", name: "Ahmad Raza", email: "raza@example.com", message: "Is it possible to add automatic spellchecking or spell enhancement for the job description fields? Other than that, beautiful 3D workspace UI!", status: "new", createdAt: new Date().toISOString() }
    ],
    announcements: [
      { id: "ann_1", title: "Major System Upgrade: Gemini 3.5 AI Engine Active", content: "We've integrated Google's latest Gemini 3.5 model! Resumes are now analyzed with state-of-the-art accuracy, providing actionable grammar suggestions, keyword lists, and ATS grades instantly.", type: "success", createdAt: new Date().toISOString() },
      { id: "ann_2", title: "Maintenance Window", content: "Minor server improvements will be applied tonight at 3 AM UTC. Resume builder services will remain fully active with local caching.", type: "info", createdAt: new Date().toISOString() }
    ],
    logs: [
      { id: "log_1", type: "system", message: "Database engine initialized successfully", timestamp: new Date().toISOString() }
    ],
    settings: {
      siteName: "Haseeb Resume Builder Pro",
      allowRegistrations: true,
      maintenanceMode: false,
      defaultPlanLimit: 3,
      proFeaturesEnabled: true
    }
  };

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaults, null, 2), "utf-8");
  } catch (err) {
    console.error("Error creating default database file:", err);
  }
  return defaults;
}

const db = loadDB();

// Helper to save DB
function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
}

// Add system log
function addLog(type: 'auth' | 'resume' | 'ai' | 'admin' | 'system', message: string, userId?: string, email?: string, details?: string) {
  const log = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    type,
    message,
    userId,
    email,
    timestamp: new Date().toISOString(),
    details
  };
  db.logs.unshift(log);
  // Keep logs at a reasonable count (max 200)
  if (db.logs.length > 200) {
    db.logs = db.logs.slice(0, 200);
  }
  saveDB();
}

// Lazy Gemini API Client Initialization (safeguards startup if key is missing)
let genAIInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is not defined. Using mock response placeholder for AI tasks.");
    }
    genAIInstance = new GoogleGenAI({
      apiKey: apiKey || "MOCK_DEVELOPMENT_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return genAIInstance;
}

// REST API Middleware for Simple Auth
// Using query parameter user_id for mock session tracking since iframe environment is highly sandboxed
function getAuthenticatedUser(req: any) {
  const userId = req.headers["authorization"] || req.query.user_id || req.body.user_id;
  if (!userId) return null;
  return db.users.find((u) => u.id === userId) || null;
}

// API Routes

// 1. Auth API
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  
  if (!db.settings.allowRegistrations) {
    return res.status(403).json({ error: "User registration is currently disabled by administrator." });
  }

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing required registration parameters." });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: "An account with this email address already exists." });
  }

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name,
    email,
    password,
    role: "user",
    isVerified: false,
    joinedAt: new Date().toISOString(),
    plan: "Free",
    status: "active"
  };

  db.users.push(newUser);
  
  // Create a default welcome resume for the newly registered user
  const welcomeResume = {
    id: `res_welcome_${Date.now()}`,
    userId: newUser.id,
    title: "My First Resume",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    templateId: "minimal",
    settings: {
      fontFamily: "Inter",
      fontSize: "medium",
      colorTheme: "Navy Classic",
      accentColor: "#1E3A8A",
      spacing: "normal",
      pageMargins: "normal",
      layoutMode: "single",
      profilePhotoVisible: false,
      sectionOrder: ["personal", "summary", "experience", "education", "skills"]
    },
    personalInfo: {
      fullName: name,
      jobTitle: "Software Professional",
      email: email,
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      profilePhoto: ""
    },
    summary: "Write a brief high-impact summary of your career achievements and skill sets here.",
    objective: "To obtain a rewarding role that leverages my knowledge and technical capacities.",
    workExperience: [],
    education: [],
    skills: [
      { id: `sk_${Date.now()}_1`, name: "JavaScript", level: 80 },
      { id: `sk_${Date.now()}_2`, name: "HTML5/CSS3", level: 85 }
    ],
    technicalSkills: [],
    languages: [],
    certifications: [],
    awards: [],
    projects: [],
    publications: [],
    internships: [],
    volunteerExperience: [],
    references: [],
    hobbies: [],
    interests: [],
    portfolioUrl: "",
    customSections: []
  };

  db.resumes.push(welcomeResume);
  saveDB();
  addLog("auth", `New user registered: ${email}`, newUser.id, email);

  // Exclude password in response
  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ user: userWithoutPassword });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password." });
  }

  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password combination." });
  }

  if (user.status === "suspended") {
    return res.status(403).json({ error: "Your account is suspended. Please contact administrator support." });
  }

  addLog("auth", `User logged in: ${email}`, user.id, email);
  
  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword });
});

app.get("/api/auth/me", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized session." });
  }
  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "No user found with this email address." });
  }
  
  addLog("auth", `Password reset requested for: ${email}`, user.id, email);
  res.json({ success: true, message: "A simulated recovery token was created. In production, an email would be sent." });
});

// 2. Resumes API
app.get("/api/resumes", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const userResumes = db.resumes.filter(r => r.userId === user.id);
  res.json(userResumes);
});

app.get("/api/resumes/:id", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const resume = db.resumes.find(r => r.id === req.params.id);
  if (!resume) return res.status(404).json({ error: "Resume not found." });
  
  // Check ownership
  if (resume.userId !== user.id && user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: You do not own this resume." });
  }

  res.json(resume);
});

app.post("/api/resumes", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const userResumesCount = db.resumes.filter(r => r.userId === user.id).length;
  if (user.plan === "Free" && userResumesCount >= db.settings.defaultPlanLimit) {
    return res.status(429).json({ 
      error: `Upgrade required: Free plan users are limited to ${db.settings.defaultPlanLimit} resumes. Please upgrade to Pro inside your dashboard!` 
    });
  }

  const { title, templateId, folderId } = req.body;
  const newResume = {
    id: `res_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    userId: user.id,
    title: title || "Untitled Resume",
    folderId: folderId || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    templateId: templateId || "ats",
    settings: {
      fontFamily: "Inter",
      fontSize: "medium",
      colorTheme: "Navy Classic",
      accentColor: "#1E3A8A",
      spacing: "normal",
      pageMargins: "normal",
      layoutMode: "single",
      profilePhotoVisible: false,
      sectionOrder: ["personal", "summary", "experience", "education", "skills", "projects", "certifications", "languages"]
    },
    personalInfo: {
      fullName: user.name,
      jobTitle: "",
      email: user.email,
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      profilePhoto: ""
    },
    summary: "",
    objective: "",
    workExperience: [],
    education: [],
    skills: [],
    technicalSkills: [],
    languages: [],
    certifications: [],
    awards: [],
    projects: [],
    publications: [],
    internships: [],
    volunteerExperience: [],
    references: [],
    hobbies: [],
    interests: [],
    portfolioUrl: "",
    customSections: []
  };

  db.resumes.push(newResume);
  saveDB();
  addLog("resume", `Resume created: "${newResume.title}"`, user.id, user.email);

  res.json(newResume);
});

app.put("/api/resumes/:id", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const index = db.resumes.findIndex(r => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Resume not found." });

  const existingResume = db.resumes[index];
  if (existingResume.userId !== user.id && user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  // Update resume fields safely
  const updatedResume = {
    ...existingResume,
    ...req.body,
    id: existingResume.id, // cannot change id
    userId: existingResume.userId, // cannot change ownership
    updatedAt: new Date().toISOString()
  };

  db.resumes[index] = updatedResume;
  saveDB();
  res.json(updatedResume);
});

app.delete("/api/resumes/:id", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const index = db.resumes.findIndex(r => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Resume not found." });

  const resume = db.resumes[index];
  if (resume.userId !== user.id && user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  db.resumes.splice(index, 1);
  saveDB();
  addLog("resume", `Resume deleted: "${resume.title}"`, user.id, user.email);

  res.json({ success: true });
});

app.post("/api/resumes/:id/duplicate", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const original = db.resumes.find(r => r.id === req.params.id);
  if (!original) return res.status(404).json({ error: "Original resume not found." });

  if (original.userId !== user.id && user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const userResumesCount = db.resumes.filter(r => r.userId === user.id).length;
  if (user.plan === "Free" && userResumesCount >= db.settings.defaultPlanLimit) {
    return res.status(429).json({ error: "Upgrade required to duplicate more resumes." });
  }

  const duplicated = {
    ...original,
    id: `res_dup_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title: `${original.title} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.resumes.push(duplicated);
  saveDB();
  addLog("resume", `Resume duplicated: "${original.title}"`, user.id, user.email);

  res.json(duplicated);
});

// 3. Folders API
app.get("/api/folders", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const userFolders = db.folders.filter(f => f.userId === user.id);
  res.json(userFolders);
});

app.post("/api/folders", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Folder name is required." });

  const newFolder = {
    id: `fld_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    userId: user.id,
    name,
    createdAt: new Date().toISOString()
  };

  db.folders.push(newFolder);
  saveDB();
  res.json(newFolder);
});

app.delete("/api/folders/:id", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const index = db.folders.findIndex(f => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Folder not found." });

  const folder = db.folders[index];
  if (folder.userId !== user.id && user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  db.folders.splice(index, 1);
  
  // Move all resumes that were inside this folder to root (empty folderId)
  db.resumes.forEach(r => {
    if (r.folderId === req.params.id) {
      r.folderId = "";
    }
  });

  saveDB();
  res.json({ success: true });
});

// 4. Feedback & Customer Messages
app.post("/api/feedback", (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Please provide name, email, and message." });
  }

  const newFeedback = {
    id: `fb_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name,
    email,
    message,
    status: "new",
    createdAt: new Date().toISOString()
  };

  db.feedbacks.push(newFeedback);
  saveDB();
  res.json({ success: true, message: "Thank you! Your inquiry was sent successfully." });
});

app.get("/api/announcements", (req, res) => {
  res.json(db.announcements);
});


// 5. Gemini AI Assistant Engine (ATS scoring, summaries, and sentence upgrades)
app.post("/api/gemini/score", async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { resume } = req.body;
  if (!resume) return res.status(400).json({ error: "Resume data is required for scoring." });

  try {
    addLog("ai", `ATS scoring requested for resume: "${resume.title}"`, user.id, user.email);
    
    // Check if Gemini API key exists
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return high-fidelity fallback grading to avoid breaking app experience in local dev without keys
      const mockResult = {
        score: Math.floor(Math.random() * 20) + 70, // 70 - 90
        atsGrade: "B",
        feedback: [
          "Format is highly readable, but can be improved with larger spacing in the work experience timeline.",
          "Add metrics (e.g., % increase in conversion or total budget managed) to highlight impact.",
          "Ensure certifications include valid dates to pass strict corporate screening bots."
        ],
        grammarIssues: [
          "Double-check bullet 2 under InnovateTech: 'reducing' might sound stronger as 'engineered robust'."
        ],
        suggestedKeywords: ["CI/CD pipelines", "Kubernetes", "Next.js", "Jest Unit Testing", "Data Normalization"],
        optimizedSummary: `High-impact Full Stack Architect with a proven track record of optimizing systems. Specialized in scaling cloud environments and steering development workflows.`
      };
      
      // Save scoring directly to the resume in DB if possible
      const index = db.resumes.findIndex(r => r.id === resume.id);
      if (index !== -1) {
        db.resumes[index].atsScore = mockResult;
        saveDB();
      }

      return res.json(mockResult);
    }

    const client = getGeminiClient();
    const resumeText = JSON.stringify({
      fullName: resume.personalInfo?.fullName,
      jobTitle: resume.personalInfo?.jobTitle,
      summary: resume.summary,
      objective: resume.objective,
      workExperience: resume.workExperience?.map((w: any) => ({ position: w.position, company: w.company, desc: w.description })),
      education: resume.education?.map((e: any) => ({ degree: e.degree, major: e.fieldOfStudy, school: e.institution })),
      skills: resume.skills?.map((s: any) => s.name),
      techSkills: resume.technicalSkills?.map((t: any) => t.skills)
    });

    const prompt = `You are a professional Executive Recruiter and Applicant Tracking System (ATS) Auditor. 
Analyze the following resume JSON representation and provide a comprehensive ATS compatibility grade, numerical score (0 to 100), detailed recommendations, spelling/grammar reviews, and suggested industry keywords to boost discoverability.

Resume Data:
${resumeText}

You MUST return your output in JSON format adhering strictly to this schema:
{
  "score": <number from 0 to 100>,
  "atsGrade": "A" | "B" | "C" | "D" | "F",
  "feedback": [<list of 3-5 constructive text suggestions>],
  "grammarIssues": [<list of spelling/grammar/active verb suggestions or empty array>],
  "suggestedKeywords": [<list of 4-6 target industry keywords currently missing or low-weight>],
  "optimizedSummary": "<write a 2-sentence enhanced professional summary using highly active vocabulary>"
}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Numerical ATS compatibility rating." },
            atsGrade: { type: Type.STRING, description: "Grades A, B, C, D, or F." },
            feedback: { type: Type.ARRAY, items: { type: Type.STRING } },
            grammarIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            optimizedSummary: { type: Type.STRING, description: "Enhanced professional summary." }
          },
          required: ["score", "atsGrade", "feedback", "grammarIssues", "suggestedKeywords", "optimizedSummary"]
        }
      }
    });

    const resultText = response.text;
    const parsedResult = JSON.parse(resultText);

    // Persist grading result to the database
    const index = db.resumes.findIndex(r => r.id === resume.id);
    if (index !== -1) {
      db.resumes[index].atsScore = parsedResult;
      saveDB();
    }

    res.json(parsedResult);
  } catch (err: any) {
    console.error("Gemini AI API scoring failed:", err);
    res.status(500).json({ error: "Gemini AI review currently overloaded. Please try again shortly.", details: err.message });
  }
});

app.post("/api/gemini/suggest-summary", async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { jobTitle, skills, experienceText } = req.body;
  if (!jobTitle) return res.status(400).json({ error: "Job title is required." });

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        summary: `Highly accomplished ${jobTitle} with a strong foundation in modern architectures. Expert in streamlined system layouts, leveraging core developer workflows and delivering high-quality client dashboards.`
      });
    }

    const client = getGeminiClient();
    const prompt = `Write a premium, executive-grade professional summary (max 3 sentences) for a resume.
Target Job Title: ${jobTitle}
Core Skills: ${skills || "software engineering, teamwork, optimization"}
Experience Highlights: ${experienceText || "several years of professional work"}

Write in a powerful, persuasive third-person voice without using generic clichés. Use active verbs like "Architected", "Pioneered", "Optimized", or "Steered".`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ summary: response.text.trim() });
  } catch (err: any) {
    console.error("Summary generation failed:", err);
    res.status(500).json({ error: "Failed to generate AI profile summary." });
  }
});

app.post("/api/gemini/enhance-bullet", async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { bulletText, roleContext } = req.body;
  if (!bulletText) return res.status(400).json({ error: "Bullet text is required." });

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        enhancedText: `• Engineered high-performance responsive interface components for ${roleContext || "the role"}, resulting in an estimated 35% increase in operational metrics.`
      });
    }

    const client = getGeminiClient();
    const prompt = `You are a professional resume writer. Take this weak resume bullet point and transform it into a premium, metrics-focused, high-impact bullet point starting with a strong action verb.
Weak Bullet: "${bulletText}"
Role Context: "${roleContext || "Software Professional"}"

Output ONLY the enhanced bullet point itself (starting with a bullet point character •), do not add conversational introduction or outro.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ enhancedText: response.text.trim() });
  } catch (err: any) {
    console.error("Bullet enhancement failed:", err);
    res.status(500).json({ error: "Failed to enhance description bullet." });
  }
});


// 6. Admin Panel API Endpoints (Role-based authorization checks)
app.get("/api/admin/users", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Forbidden: Administrator privilege required." });
  
  // Return users with safety (exclude passwords)
  const safeUsers = db.users.map(({ password, ...u }) => u);
  res.json(safeUsers);
});

app.put("/api/admin/users/:id", (req, res) => {
  const admin = getAuthenticatedUser(req);
  if (!admin || admin.role !== "admin") return res.status(403).json({ error: "Forbidden" });

  const user = db.users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });

  const { role, plan, status } = req.body;
  if (role) user.role = role;
  if (plan) user.plan = plan;
  if (status) user.status = status;

  saveDB();
  addLog("admin", `Modified user account ${user.email} -> Status: ${user.status}, Plan: ${user.plan}`, admin.id, admin.email);
  res.json(user);
});

app.get("/api/admin/feedbacks", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  res.json(db.feedbacks);
});

app.put("/api/admin/feedbacks/:id", (req, res) => {
  const admin = getAuthenticatedUser(req);
  if (!admin || admin.role !== "admin") return res.status(403).json({ error: "Forbidden" });

  const fb = db.feedbacks.find(f => f.id === req.params.id);
  if (!fb) return res.status(404).json({ error: "Feedback not found." });

  if (req.body.status) fb.status = req.body.status;
  saveDB();
  res.json(fb);
});

app.get("/api/admin/logs", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  res.json(db.logs);
});

app.post("/api/admin/announcements", (req, res) => {
  const admin = getAuthenticatedUser(req);
  if (!admin || admin.role !== "admin") return res.status(403).json({ error: "Forbidden" });

  const { title, content, type } = req.body;
  if (!title || !content) return res.status(400).json({ error: "Title and content required." });

  const newAnn = {
    id: `ann_${Date.now()}`,
    title,
    content,
    type: type || "info",
    createdAt: new Date().toISOString()
  };

  db.announcements.unshift(newAnn);
  saveDB();
  addLog("admin", `Created announcement: "${title}"`, admin.id, admin.email);
  res.json(newAnn);
});

app.put("/api/admin/settings", (req, res) => {
  const admin = getAuthenticatedUser(req);
  if (!admin || admin.role !== "admin") return res.status(403).json({ error: "Forbidden" });

  db.settings = {
    ...db.settings,
    ...req.body
  };
  saveDB();
  addLog("admin", `Updated system general settings`, admin.id, admin.email);
  res.json(db.settings);
});

app.get("/api/admin/analytics", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Forbidden" });

  const totalUsers = db.users.length;
  const totalResumes = db.resumes.length;
  const totalProUsers = db.users.filter(u => u.plan === "Pro" || u.plan === "Enterprise").length;
  const totalFeedbacks = db.feedbacks.length;

  // Mock aggregates
  const scoreDistribution = [
    { label: "90-100 (Excellent)", count: db.resumes.filter(r => r.atsScore && r.atsScore.score >= 90).length },
    { label: "80-89 (Good)", count: db.resumes.filter(r => r.atsScore && r.atsScore.score >= 80 && r.atsScore.score < 90).length + 1 }, // default sample
    { label: "70-79 (Average)", count: 3 },
    { label: "<70 (Needs Review)", count: 1 }
  ];

  const templatePopularity = [
    { templateId: "developer", count: db.resumes.filter(r => r.templateId === "developer").length },
    { templateId: "minimal", count: db.resumes.filter(r => r.templateId === "minimal").length },
    { templateId: "modern", count: db.resumes.filter(r => r.templateId === "modern").length },
    { templateId: "ats", count: db.resumes.filter(r => r.templateId === "ats").length }
  ];

  res.json({
    totalUsers,
    totalResumes,
    totalProUsers,
    totalFeedbacks,
    resumesCreatedToday: 2,
    activeUsers24h: 3,
    scoreDistribution,
    templatePopularity
  });
});


// Vite Dev & Production Client Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Haseeb Resume Builder Pro Server running on port ${PORT}`);
  });
}

startServer();
