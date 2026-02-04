// Simple in-memory database structure
// In production, replace with MongoDB using mongoose

import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface User {
  _id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'buyer' | 'problem-solver';
  profile?: {
    skills?: string[];
    bio?: string;
    portfolio?: string;
  };
  createdAt: string;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  buyerId: string;
  assignedSolverId?: string;
  status: 'open' | 'assigned' | 'in-progress' | 'completed';
  budget?: number;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Request {
  _id: string;
  projectId: string;
  solverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  proposal?: string;
  createdAt: string;
}

export interface Task {
  _id: string;
  projectId: string;
  solverId: string;
  title: string;
  description: string;
  deadline: string;
  status: 'not-started' | 'in-progress' | 'submitted' | 'completed' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  _id: string;
  taskId: string;
  solverId: string;
  fileUrl: string;
  fileName: string;
  status: 'submitted' | 'accepted' | 'rejected';
  feedback?: string;
  submittedAt: string;
  reviewedAt?: string;
}

// In-memory storage
let users: User[] = [];
let projects: Project[] = [];
let requests: Request[] = [];
let tasks: Task[] = [];
let submissions: Submission[] = [];

// Initialize with default admin
function initializeDatabase() {
  if (users.length === 0) {
    const adminPassword = bcryptjs.hashSync('admin123', 10);
    users.push({
      _id: '1',
      email: 'admin@example.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
  }
}

initializeDatabase();

// Auth helpers
export function createToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): string | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

// User operations
export async function registerUser(email: string, password: string, name: string): Promise<User | null> {
  if (users.find(u => u.email === email)) {
    return null;
  }
  
  const hashedPassword = bcryptjs.hashSync(password, 10);
  const newUser: User = {
    _id: Date.now().toString(),
    email,
    password: hashedPassword,
    name,
    role: 'problem-solver',
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  return newUser;
}

export async function loginUser(email: string, password: string): Promise<User | null> {
  const user = users.find(u => u.email === email);
  if (!user) return null;
  
  const isValid = bcryptjs.compareSync(password, user.password);
  if (!isValid) return null;
  
  return user;
}

export function getUserById(id: string): User | undefined {
  return users.find(u => u._id === id);
}

export function getAllUsers(): User[] {
  return users;
}

export function assignBuyerRole(userId: string): User | null {
  const user = users.find(u => u._id === userId);
  if (user) {
    user.role = 'buyer';
  }
  return user || null;
}

export function updateUserProfile(userId: string, profile: any): User | null {
  const user = users.find(u => u._id === userId);
  if (user) {
    user.profile = { ...user.profile, ...profile };
  }
  return user || null;
}

// Project operations
export function createProject(title: string, description: string, buyerId: string, budget?: number, deadline?: string): Project {
  const newProject: Project = {
    _id: Date.now().toString(),
    title,
    description,
    buyerId,
    status: 'open',
    budget,
    deadline,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  projects.push(newProject);
  return newProject;
}

export function getProjectById(id: string): Project | undefined {
  return projects.find(p => p._id === id);
}

export function getAllProjects(): Project[] {
  return projects;
}

export function getProjectsByBuyer(buyerId: string): Project[] {
  return projects.filter(p => p.buyerId === buyerId);
}

export function getOpenProjects(): Project[] {
  return projects.filter(p => p.status === 'open');
}

export function updateProject(id: string, updates: Partial<Project>): Project | null {
  const project = projects.find(p => p._id === id);
  if (project) {
    Object.assign(project, updates);
    project.updatedAt = new Date().toISOString();
  }
  return project || null;
}

// Request operations
export function createRequest(projectId: string, solverId: string, proposal?: string): Request {
  const newRequest: Request = {
    _id: Date.now().toString(),
    projectId,
    solverId,
    status: 'pending',
    proposal,
    createdAt: new Date().toISOString(),
  };
  
  requests.push(newRequest);
  return newRequest;
}

export function getRequestsByProject(projectId: string): Request[] {
  return requests.filter(r => r.projectId === projectId);
}

export function getRequestById(id: string): Request | undefined {
  return requests.find(r => r._id === id);
}

export function updateRequest(id: string, updates: Partial<Request>): Request | null {
  const request = requests.find(r => r._id === id);
  if (request) {
    Object.assign(request, updates);
  }
  return request || null;
}

// Task operations
export function createTask(projectId: string, solverId: string, title: string, description: string, deadline: string): Task {
  const newTask: Task = {
    _id: Date.now().toString(),
    projectId,
    solverId,
    title,
    description,
    deadline,
    status: 'not-started',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  tasks.push(newTask);
  return newTask;
}

export function getTasksByProject(projectId: string): Task[] {
  return tasks.filter(t => t.projectId === projectId);
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find(t => t._id === id);
}

export function updateTask(id: string, updates: Partial<Task>): Task | null {
  const task = tasks.find(t => t._id === id);
  if (task) {
    Object.assign(task, updates);
    task.updatedAt = new Date().toISOString();
  }
  return task || null;
}

// Submission operations
export function createSubmission(taskId: string, solverId: string, fileUrl: string, fileName: string): Submission {
  const newSubmission: Submission = {
    _id: Date.now().toString(),
    taskId,
    solverId,
    fileUrl,
    fileName,
    status: 'submitted',
    submittedAt: new Date().toISOString(),
  };
  
  submissions.push(newSubmission);
  return newSubmission;
}

export function getSubmissionsByTask(taskId: string): Submission[] {
  return submissions.filter(s => s.taskId === taskId);
}

export function getSubmissionById(id: string): Submission | undefined {
  return submissions.find(s => s._id === id);
}

export function updateSubmission(id: string, updates: Partial<Submission>): Submission | null {
  const submission = submissions.find(s => s._id === id);
  if (submission) {
    Object.assign(submission, updates);
    if (updates.status === 'accepted' || updates.status === 'rejected') {
      submission.reviewedAt = new Date().toISOString();
    }
  }
  return submission || null;
}
