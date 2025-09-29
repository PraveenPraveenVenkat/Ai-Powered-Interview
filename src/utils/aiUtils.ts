import { Answer, Question } from '@/store/slices/interviewSlice';

/**
 * Generates an AI-powered score for the interview answers
 * This is a simplified version - in a real application, this would use actual AI services
 */
export const generateAIScore = (answers: Answer[], questions: Question[]): number => {
  if (answers.length === 0) return 0;
  
  let totalScore = 0;
  let totalWeight = 0;
  
  answers.forEach(answer => {
    const question = questions.find(q => q.id === answer.questionId);
    if (!question) return;
    
    // Calculate score based on multiple factors
    const answerScore = calculateAnswerScore(answer, question);
    const difficultyWeight = getDifficultyWeight(question.difficulty);
    
    totalScore += answerScore * difficultyWeight;
    totalWeight += difficultyWeight;
  });
  
  return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
};

/**
 * Calculates score for a single answer
 */
const calculateAnswerScore = (answer: Answer, question: Question): number => {
  const { answer: text, timeSpent } = answer;
  const { timeLimit, difficulty } = question;
  
  // Base score factors
  let score = 0;
  
  // 1. Content quality (simplified text analysis)
  const contentScore = analyzeContent(text, difficulty);
  score += contentScore * 0.6; // 60% weight for content
  
  // 2. Time management
  const timeScore = analyzeTimeManagement(timeSpent, timeLimit);
  score += timeScore * 0.3; // 30% weight for time management
  
  // 3. Answer completeness
  const completenessScore = analyzeCompleteness(text, difficulty);
  score += completenessScore * 0.1; // 10% weight for completeness
  
  return Math.min(100, Math.max(0, score));
};

/**
 * Analyzes content quality based on length, keywords, and structure
 */
const analyzeContent = (text: string, difficulty: string): number => {
  const words = text.trim().split(/\s+/).length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  
  // Expected word counts by difficulty
  const expectedWords = {
    easy: { min: 20, optimal: 50, max: 100 },
    medium: { min: 40, optimal: 100, max: 200 },
    hard: { min: 80, optimal: 200, max: 400 },
  };
  
  const expected = expectedWords[difficulty as keyof typeof expectedWords];
  
  // Length score
  let lengthScore = 0;
  if (words >= expected.min && words <= expected.max) {
    if (words >= expected.optimal * 0.8 && words <= expected.optimal * 1.2) {
      lengthScore = 100; // Optimal length
    } else {
      lengthScore = 80; // Good length
    }
  } else if (words < expected.min) {
    lengthScore = Math.max(20, (words / expected.min) * 60);
  } else {
    lengthScore = Math.max(40, 80 - ((words - expected.max) / expected.max) * 40);
  }
  
  // Technical keyword bonus (simplified)
  const technicalKeywords = [
    'react', 'node', 'javascript', 'typescript', 'database', 'api', 'state',
    'component', 'hook', 'express', 'mongodb', 'sql', 'authentication', 'security',
    'performance', 'optimization', 'scalability', 'architecture', 'design',
  ];
  
  const keywordCount = technicalKeywords.reduce((count, keyword) => {
    return count + (text.toLowerCase().includes(keyword) ? 1 : 0);
  }, 0);
  
  const keywordBonus = Math.min(15, keywordCount * 3);
  
  return Math.min(100, lengthScore + keywordBonus);
};

/**
 * Analyzes time management efficiency
 */
const analyzeTimeManagement = (timeSpent: number, timeLimit: number): number => {
  const percentage = timeSpent / timeLimit;
  
  if (percentage <= 0.1) return 30; // Too quick, might be incomplete
  if (percentage <= 0.5) return 90; // Good time management
  if (percentage <= 0.8) return 100; // Optimal time usage
  if (percentage <= 0.95) return 85; // Used most of the time
  if (percentage < 1.0) return 70; // Cut it close
  return 50; // Timed out
};

/**
 * Analyzes answer completeness
 */
const analyzeCompleteness = (text: string, difficulty: string): number => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const hasExamples = /example|instance|like|such as|for example/i.test(text);
  const hasStructure = sentences >= 3;
  
  let score = 50; // Base score
  
  if (hasStructure) score += 25;
  if (hasExamples) score += 25;
  
  // Difficulty-specific bonuses
  if (difficulty === 'hard') {
    const hasTechnicalDepth = /implement|design|architecture|consider|approach/i.test(text);
    if (hasTechnicalDepth) score += 10;
  }
  
  return Math.min(100, score);
};

/**
 * Gets difficulty weight for scoring
 */
const getDifficultyWeight = (difficulty: string): number => {
  switch (difficulty) {
    case 'easy': return 1.0;
    case 'medium': return 1.5;
    case 'hard': return 2.0;
    default: return 1.0;
  }
};

/**
 * Generates an AI summary of the interview performance
 */
export const generateAISummary = (
  answers: Answer[],
  questions: Question[],
  totalScore: number
): string => {
  if (answers.length === 0) {
    return "No answers provided during the interview.";
  }
  
  const answeredQuestions = answers.length;
  const totalQuestions = questions.length;
  
  // Analyze performance by difficulty
  const performanceByDifficulty = {
    easy: { total: 0, answered: 0, avgScore: 0 },
    medium: { total: 0, answered: 0, avgScore: 0 },
    hard: { total: 0, answered: 0, avgScore: 0 },
  };
  
  questions.forEach(question => {
    const difficulty = question.difficulty as keyof typeof performanceByDifficulty;
    performanceByDifficulty[difficulty].total++;
    
    const answer = answers.find(a => a.questionId === question.id);
    if (answer) {
      performanceByDifficulty[difficulty].answered++;
      const score = calculateAnswerScore(answer, question);
      performanceByDifficulty[difficulty].avgScore = 
        (performanceByDifficulty[difficulty].avgScore + score) / performanceByDifficulty[difficulty].answered;
    }
  });
  
  // Generate summary based on performance
  let summary = "";
  
  // Overall performance
  if (totalScore >= 85) {
    summary += "Excellent performance! ";
  } else if (totalScore >= 70) {
    summary += "Good performance overall. ";
  } else if (totalScore >= 55) {
    summary += "Satisfactory performance with room for improvement. ";
  } else {
    summary += "Performance below expectations. ";
  }
  
  // Completion rate
  if (answeredQuestions === totalQuestions) {
    summary += "Completed all questions. ";
  } else {
    summary += `Completed ${answeredQuestions} out of ${totalQuestions} questions. `;
  }
  
  // Strengths and areas for improvement
  const strengths = [];
  const improvements = [];
  
  Object.entries(performanceByDifficulty).forEach(([difficulty, perf]) => {
    if (perf.answered > 0) {
      if (perf.avgScore >= 75) {
        strengths.push(`${difficulty} questions`);
      } else if (perf.avgScore < 60) {
        improvements.push(`${difficulty}-level concepts`);
      }
    }
  });
  
  if (strengths.length > 0) {
    summary += `Strong performance in ${strengths.join(' and ')}. `;
  }
  
  if (improvements.length > 0) {
    summary += `Consider reviewing ${improvements.join(' and ')}. `;
  }
  
  // Recommendation
  if (totalScore >= 75) {
    summary += "Recommended for the next round.";
  } else if (totalScore >= 60) {
    summary += "Consider for further evaluation.";
  } else {
    summary += "Additional preparation recommended.";
  }
  
  return summary;
};

/**
 * Provides feedback for individual answers (future enhancement)
 */
export const generateAnswerFeedback = (answer: Answer, question: Question): string => {
  const score = calculateAnswerScore(answer, question);
  
  if (score >= 85) {
    return "Excellent answer with good technical depth and clear explanation.";
  } else if (score >= 70) {
    return "Good answer, covers the main points well.";
  } else if (score >= 55) {
    return "Adequate answer but could benefit from more detail or examples.";
  } else {
    return "Answer needs more depth and technical explanation.";
  }
};