
export type Language = 'ar' | 'fr';

export enum AppTab {
  LANDING = 'landing',
  DASHBOARD = 'dashboard',
  AI_TOOLS = 'ai_tools',
  MARKETING = 'marketing',
  CHAT = 'chat',
  IMAGE = 'image',
  VIDEO = 'video',
  LIVE = 'live',
  EXAM_GEN = 'exam_gen',
  MODEL_HUB = 'model_hub',
  CORRECTION = 'correction',
  LESSON_PLANNER = 'lesson_planner',
  LESSONS = 'lessons',
  QUIZ = 'quiz', 
  PARENT_CONNECT = 'parent_connect',
  LIBRARY = 'library',
  APP_MANUAL = 'app_manual',
  ADMIN = 'admin',
  SCANNER = 'scanner',
  SUMMARY_GEN = 'summary_gen',
  CURRICULUM_HUB = 'curriculum_hub'
}

export interface AIModel {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  systemInstruction: string;
}

export interface UserStats {
  totalUsers: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  apiCosts: number;
}

export interface TeacherStats {
  examsCreated: number;
  studentsHelped: number;
  timeSaved: string;
  plan: string;
}

export interface PricingPlan {
  name: string;
  price: string;
  features: string[];
  isPopular?: boolean;
}

export interface ExamContent {
  title: string;
  level: string;
  subject: string;
  semester: string;
  duration: string;
  schoolName?: string;
  schoolLogo?: string;
  examNumber?: string;
  questions: Array<{
    text: string;
    points: string;
    correction: string;
  }>;
}

export interface QuizContent {
  title: string;
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  groundingUrls?: Array<{ uri: string; title: string }>;
}

export interface ImageResult {
  id: string;
  url: string;
  prompt: string;
}

export interface VideoResult {
  id: string;
  url: string;
  prompt: string;
}

export interface InteractiveCheckpoint {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InteractiveScene {
  title: string;
  badge: string;
  visualType: 'INTRO' | 'CONCEPT' | 'FORMULA' | 'EXAMPLE' | 'CHECKPOINT' | 'SUMMARY' | string;
  keyPoints: string[];
  highlightBox?: string;
  narration: string;
  durationSeconds: number;
  checkpointQuestion?: InteractiveCheckpoint;
}

export interface InteractiveLesson {
  title: string;
  subtitle: string;
  totalDurationLabel: string;
  scenes: InteractiveScene[];
}

