import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InterviewSession } from './interviewSlice';

export interface CandidateProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  resumeFile?: File;
  resumeText?: string;
  createdAt: number;
}

export interface Candidate {
  profile: CandidateProfile;
  interviewSessions: InterviewSession[];
  finalScore?: number;
  finalAiSummary?: string;
  status: 'pending' | 'interviewed' | 'completed';
}

interface CandidateState {
  candidates: Candidate[];
  currentCandidate: CandidateProfile | null;
  searchQuery: string;
  sortBy: 'score' | 'name' | 'date';
  sortOrder: 'asc' | 'desc';
}

const initialState: CandidateState = {
  candidates: [],
  currentCandidate: null,
  searchQuery: '',
  sortBy: 'score',
  sortOrder: 'desc',
};

const candidateSlice = createSlice({
  name: 'candidate',
  initialState,
  reducers: {
    setCurrentCandidate: (state, action: PayloadAction<CandidateProfile>) => {
      state.currentCandidate = action.payload;
      
      // Check if candidate already exists, if not add them
      const existingCandidate = state.candidates.find(c => c.profile.email === action.payload.email);
      if (!existingCandidate) {
        state.candidates.push({
          profile: action.payload,
          interviewSessions: [],
          status: 'pending',
        });
      }
    },
    
    updateCandidateProfile: (state, action: PayloadAction<Partial<CandidateProfile>>) => {
      if (state.currentCandidate) {
        state.currentCandidate = { ...state.currentCandidate, ...action.payload };
        
        // Update in candidates list too
        const candidateIndex = state.candidates.findIndex(c => c.profile.id === state.currentCandidate!.id);
        if (candidateIndex !== -1) {
          state.candidates[candidateIndex].profile = state.currentCandidate;
        }
      }
    },
    
    addInterviewSession: (state, action: PayloadAction<{ candidateId: string; session: InterviewSession }>) => {
      const { candidateId, session } = action.payload;
      const candidateIndex = state.candidates.findIndex(c => c.profile.id === candidateId);
      
      if (candidateIndex !== -1) {
        state.candidates[candidateIndex].interviewSessions.push(session);
        state.candidates[candidateIndex].status = 'interviewed';
        
        // Update final score and summary if session is completed
        if (session.status === 'completed' && session.totalScore !== undefined) {
          state.candidates[candidateIndex].finalScore = session.totalScore;
          state.candidates[candidateIndex].finalAiSummary = session.aiSummary;
          state.candidates[candidateIndex].status = 'completed';
        }
      }
    },
    
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    
    setSorting: (state, action: PayloadAction<{ sortBy: 'score' | 'name' | 'date'; sortOrder: 'asc' | 'desc' }>) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    
    clearCurrentCandidate: (state) => {
      state.currentCandidate = null;
    },
  },
});

export const {
  setCurrentCandidate,
  updateCandidateProfile,
  addInterviewSession,
  setSearchQuery,
  setSorting,
  clearCurrentCandidate,
} = candidateSlice.actions;

export default candidateSlice.reducer;