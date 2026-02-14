
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Flashcard {
  term: string;
  definition: string;
}

export interface Attachment {
  type: 'image' | 'video' | 'document' | 'link';
  url: string;
  name?: string;
}

export type ResourceCategory = 'Test' | 'Book' | 'Homework' | 'Resource' | 'Lecture';

export interface StudyMaterial {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'video' | 'link';
  category: ResourceCategory;
  url: string;
  description?: string;
  content?: string;
  uploadedAt: string;
  isPublished?: boolean;
}

export interface Reaction {
  emoji: string;
  count: number;
  hasReacted: boolean;
}

export interface Post {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  isAI?: boolean;
  isFlagged?: boolean;
  isOnline?: boolean;
  suggestedMaterials?: string[];
  replies?: Post[];
  reactions?: Reaction[];
  attachments?: Attachment[];
}

export interface UserProfile {
  name: string;
  nickname: string;
  avatarUrl: string;
  email: string;
  isLoggedIn: boolean;
  isOnline?: boolean;
  role?: 'admin' | 'student';
}

export interface AIAvatar {
  id: string;
  name: string;
  role: string;
  personality: string;
  image: string;
  isDefault?: boolean;
}
