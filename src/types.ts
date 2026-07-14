export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Hidden in API responses
  role: 'admin' | 'user';
  isVerified: boolean;
  joinedAt: string;
  plan: 'Free' | 'Pro' | 'Enterprise';
  status: 'active' | 'suspended';
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
}

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  profilePhoto?: string; // base64 or URL
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  gpa: string;
  description: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 1-5 or 0-100
}

export interface TechnicalSkill {
  id: string;
  category: string; // e.g. Languages, Frameworks
  skills: string; // Comma-separated or bullet list
}

export interface Language {
  id: string;
  name: string;
  proficiency: 'Beginner' | 'Intermediate' | 'Professional' | 'Native' | 'Fluent';
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expirationDate: string;
  credentialId?: string;
  url?: string;
}

export interface Award {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  url?: string;
  description: string;
}

export interface Publication {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url?: string;
  description: string;
}

export interface Internship {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string;
}

export interface VolunteerExperience {
  id: string;
  organization: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Reference {
  id: string;
  name: string;
  company: string;
  position: string;
  email: string;
  phone: string;
  relationship: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  description?: string;
}

export interface CustomSection {
  id: string;
  heading: string;
  items: CustomSectionItem[];
}

export interface ResumeSettings {
  fontFamily: string;
  fontSize: 'small' | 'medium' | 'large';
  colorTheme: string; // hex code or theme name
  accentColor: string; // hex code
  spacing: 'compact' | 'normal' | 'relaxed';
  pageMargins: 'narrow' | 'normal' | 'wide';
  layoutMode: 'single' | 'double' | 'split';
  profilePhotoVisible: boolean;
  sectionOrder: string[]; // list of section IDs in display order
}

export interface ResumeScore {
  score: number;
  atsGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  feedback: string[];
  grammarIssues: string[];
  suggestedKeywords: string[];
  optimizedSummary?: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  folderId?: string; // undefined or empty string = Root
  createdAt: string;
  updatedAt: string;
  templateId: string; // 'ats' | 'modern' | 'minimal' | 'creative' | 'executive' | 'developer' | 'designer' | 'elegant'
  
  settings: ResumeSettings;
  personalInfo: PersonalInfo;
  summary: string;
  objective: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  technicalSkills: TechnicalSkill[];
  languages: Language[];
  certifications: Certification[];
  awards: Award[];
  projects: Project[];
  publications: Publication[];
  internships: Internship[];
  volunteerExperience: VolunteerExperience[];
  references: Reference[];
  hobbies: string[];
  interests: string[];
  portfolioUrl: string;
  customSections: CustomSection[];
  
  atsScore?: ResumeScore;
}

export interface Feedback {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'resolved';
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
  createdAt: string;
}

export interface SystemSettings {
  siteName: string;
  allowRegistrations: boolean;
  maintenanceMode: boolean;
  defaultPlanLimit: number;
  proFeaturesEnabled: boolean;
}

export interface SystemLog {
  id: string;
  type: 'auth' | 'resume' | 'ai' | 'admin' | 'system';
  message: string;
  userId?: string;
  email?: string;
  timestamp: string;
  details?: string;
}

export interface DashboardAnalytics {
  totalUsers: number;
  totalResumes: number;
  totalProUsers: number;
  totalFeedbacks: number;
  resumesCreatedToday: number;
  activeUsers24h: number;
  scoreDistribution: { label: string; count: number }[];
  templatePopularity: { templateId: string; count: number }[];
}
