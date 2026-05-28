import { create } from 'zustand';

export type Role = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: Role;
  name: string;
  isVerified?: boolean; // For student QR verification
}

export interface Subject {
  id: string;
  name: string;
  isLocked: boolean;
  durationMinutes: number;
  minSubmitMinutes: number;
}

export interface Question {
  id: string;
  subjectId: string;
  text: string;
  answerKey: string;
  ipAddress?: string;
  device?: string;
}

export interface SessionPin {
  id: string;
  pin: string;
  description: string;
  isActive: boolean;
}

export interface StudentStats {
  cheatAttempts: number;
  score: number | null;
  status: 'pending' | 'ongoing' | 'completed' | 'cheated';
  answers: Record<string, string>;
  startTime: number | null;
}

// Global store
interface AppState {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  setVerifiedStatus: (status: boolean) => void;

  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  subjects: Subject[];
  addSubject: (subject: Subject) => void;
  updateSubject: (id: string, subject: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;

  questions: Question[];
  addQuestion: (question: Question) => void;
  deleteQuestion: (id: string) => void;

  sessionPins: SessionPin[];
  addSessionPin: (pin: SessionPin) => void;
  updateSessionPin: (id: string, pin: Partial<SessionPin>) => void;
  deleteSessionPin: (id: string) => void;

  // subjectId -> studentId -> StudentStats
  examRecords: Record<string, Record<string, StudentStats>>;
  initializeExamRecord: (subjectId: string, studentId: string) => void;
  updateExamRecord: (subjectId: string, studentId: string, data: Partial<StudentStats>) => void;
  recordCheatAttempt: (subjectId: string, studentId: string) => void;

  siteSettings: {
    heroTitle: string;
    institutionName: string;
    bgImage: string;
    logoImage?: string;
  };
  updateSiteSettings: (settings: Partial<AppState['siteSettings']>) => void;
}

// Initial mock data
const initialUsers: User[] = [
  { id: '1', username: 'admin', role: 'admin', name: 'Administrator' },
  { id: '2', username: 'guru1', role: 'teacher', name: 'Budi Santoso' },
  { id: '3', username: 'siswa1', role: 'student', name: 'Andi Saputra', isVerified: false },
  { id: '4', username: 'siswa2', role: 'student', name: 'Siti Aminah', isVerified: false },
];

const initialSubjects: Subject[] = [
  { id: 's1', name: 'Matematika Dasar', isLocked: false, durationMinutes: 60, minSubmitMinutes: 10 },
  { id: 's2', name: 'Bahasa Indonesia', isLocked: true, durationMinutes: 90, minSubmitMinutes: 15 },
];

export const useStore = create<AppState>((set) => ({
  currentUser: null,
  login: (user) => set({ currentUser: user }),
  logout: () => set((state) => {
    if (state.currentUser?.role === 'student') {
      const users = state.users.map(u => u.id === state.currentUser!.id ? { ...u, isVerified: false } : u);
      return { currentUser: null, users };
    }
    return { currentUser: null };
  }),
  setVerifiedStatus: (status) => set((state) => {
    if (state.currentUser) {
       return { currentUser: { ...state.currentUser, isVerified: status } };
    }
    return state;
  }),

  users: initialUsers,
  addUser: (user) => set((state) => ({ users: [...state.users, user] })),
  updateUser: (id, user) => set((state) => ({
    users: state.users.map((u) => (u.id === id ? { ...u, ...user } : u)),
    // Update currentUser if it's the one being modified (e.g. verified status by teacher)
    currentUser: state.currentUser?.id === id ? { ...state.currentUser, ...user } : state.currentUser
  })),
  deleteUser: (id) => set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

  subjects: initialSubjects,
  addSubject: (subject) => set((state) => ({ subjects: [...state.subjects, subject] })),
  updateSubject: (id, subject) => set((state) => ({
    subjects: state.subjects.map((s) => (s.id === id ? { ...s, ...subject } : s)),
  })),
  deleteSubject: (id) => set((state) => ({ subjects: state.subjects.filter((s) => s.id !== id) })),

  questions: [],
  addQuestion: (question) => set((state) => ({ questions: [...state.questions, question] })),
  deleteQuestion: (id) => set((state) => ({ questions: state.questions.filter((q) => q.id !== id) })),

  sessionPins: [{ id: 'p1', pin: '123456', description: 'Sesi Pagi', isActive: true }],
  addSessionPin: (pin) => set((state) => ({ sessionPins: [...state.sessionPins, pin] })),
  updateSessionPin: (id, pin) => set((state) => ({
    sessionPins: state.sessionPins.map((p) => (p.id === id ? { ...p, ...pin } : p))
  })),
  deleteSessionPin: (id) => set((state) => ({ sessionPins: state.sessionPins.filter((p) => p.id !== id) })),

  examRecords: {},
  initializeExamRecord: (subjectId, studentId) => set((state) => {
    const defaultStats: StudentStats = {
      cheatAttempts: 0,
      score: null,
      status: 'pending',
      answers: {},
      startTime: null
    };
    return {
      examRecords: {
        ...state.examRecords,
        [subjectId]: {
          ...(state.examRecords[subjectId] || {}),
          [studentId]: state.examRecords[subjectId]?.[studentId] || defaultStats
        }
      }
    };
  }),
  updateExamRecord: (subjectId, studentId, data) => set((state) => {
    const currentSubjectRecords = state.examRecords[subjectId] || {};
    const currentStudentStats = currentSubjectRecords[studentId] || {
      cheatAttempts: 0, score: null, status: 'pending', answers: {}, startTime: null
    };
    
    return {
      examRecords: {
        ...state.examRecords,
        [subjectId]: {
          ...currentSubjectRecords,
          [studentId]: { ...currentStudentStats, ...data }
        }
      }
    };
  }),
  recordCheatAttempt: (subjectId, studentId) => set((state) => {
     const currentSubjectRecords = state.examRecords[subjectId] || {};
     const currentStudentStats = currentSubjectRecords[studentId];
     if (!currentStudentStats) return state;

     return {
       examRecords: {
         ...state.examRecords,
         [subjectId]: {
           ...currentSubjectRecords,
           [studentId]: { 
             ...currentStudentStats, 
             cheatAttempts: currentStudentStats.cheatAttempts + 1,
             status: 'cheated' // Set status to cheated
            }
         }
       }
     };
  }),

  siteSettings: {
    heroTitle: 'Sistem Ujian Berbasis Komputer (CBT)',
    institutionName: 'Sekolah Menengah Atas Nasional',
    bgImage: 'https://images.unsplash.com/photo-1513258496099-48168024aec0?q=80&w=2670&auto=format&fit=crop',
  },
  updateSiteSettings: (settings) => set((state) => ({
    siteSettings: { ...state.siteSettings, ...settings }
  }))
}));
