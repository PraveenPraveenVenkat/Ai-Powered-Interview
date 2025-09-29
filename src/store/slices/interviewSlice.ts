import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Question {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in seconds
  category: string;
}

export interface Answer {
  questionId: string;
  answer: string;
  timeSpent: number;
  timestamp: number;
  score?: number;
}

export interface InterviewSession {
  id: string;
  candidateId: string;
  questions: Question[];
  answers: Answer[];
  currentQuestionIndex: number;
  status: 'pending' | 'in-progress' | 'paused' | 'completed';
  startTime?: number;
  endTime?: number;
  totalScore?: number;
  aiSummary?: string;
  timeRemaining?: number;
}

interface InterviewState {
  currentSession: InterviewSession | null;
  isTimerRunning: boolean;
  timeRemaining: number;
  isPaused: boolean;
}

const initialState: InterviewState = {
  currentSession: null,
  isTimerRunning: false,
  timeRemaining: 0,
  isPaused: false,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview: (state, action: PayloadAction<{ candidateId: string; questions: Question[] }>) => {
      const { candidateId, questions } = action.payload;
      state.currentSession = {
        id: `interview_${Date.now()}`,
        candidateId,
        questions,
        answers: [],
        currentQuestionIndex: 0,
        status: 'in-progress',
        startTime: Date.now(),
      };
      state.timeRemaining = questions[0]?.timeLimit || 0;
      state.isTimerRunning = true;
      state.isPaused = false;
    },
    
    submitAnswer: (state, action: PayloadAction<{ answer: string; timeSpent: number }>) => {
      if (!state.currentSession) return;
      
      const { answer, timeSpent } = action.payload;
      const currentQuestion = state.currentSession.questions[state.currentSession.currentQuestionIndex];
      
      if (currentQuestion) {
        state.currentSession.answers.push({
          questionId: currentQuestion.id,
          answer,
          timeSpent,
          timestamp: Date.now(),
        });
        
        // Move to next question
        state.currentSession.currentQuestionIndex += 1;
        
        if (state.currentSession.currentQuestionIndex >= state.currentSession.questions.length) {
          // Interview completed
          state.currentSession.status = 'completed';
          state.currentSession.endTime = Date.now();
          state.isTimerRunning = false;
          state.timeRemaining = 0;
        } else {
          // Set timer for next question
          const nextQuestion = state.currentSession.questions[state.currentSession.currentQuestionIndex];
          state.timeRemaining = nextQuestion.timeLimit;
          state.isTimerRunning = true;
          state.isPaused = false;
        }
      }
    },
    
    pauseInterview: (state) => {
      if (state.currentSession) {
        state.currentSession.status = 'paused';
        state.isTimerRunning = false;
        state.isPaused = true;
      }
    },
    
    resumeInterview: (state) => {
      if (state.currentSession) {
        state.currentSession.status = 'in-progress';
        state.isTimerRunning = true;
        state.isPaused = false;
      }
    },
    
    updateTimer: (state, action: PayloadAction<number>) => {
      state.timeRemaining = Math.max(0, action.payload);
      if (state.timeRemaining === 0 && state.isTimerRunning) {
        // Auto-submit when timer runs out
        state.isTimerRunning = false;
      }
    },
    
    setInterviewScore: (state, action: PayloadAction<{ totalScore: number; aiSummary: string }>) => {
      if (state.currentSession) {
        state.currentSession.totalScore = action.payload.totalScore;
        state.currentSession.aiSummary = action.payload.aiSummary;
      }
    },
    
    resetInterview: (state) => {
      state.currentSession = null;
      state.isTimerRunning = false;
      state.timeRemaining = 0;
      state.isPaused = false;
    },
  },
});

export const {
  startInterview,
  submitAnswer,
  pauseInterview,
  resumeInterview,
  updateTimer,
  setInterviewScore,
  resetInterview,
} = interviewSlice.actions;

export default interviewSlice.reducer;