import { Question } from '@/store/slices/interviewSlice';

// Pre-defined questions for full-stack React/Node role
const questionBank = {
  easy: [
    {
      id: 'easy_1',
      text: "Can you explain what React is and why it's popular for building user interfaces?",
      difficulty: 'easy' as const,
      timeLimit: 20,
      category: 'React Basics',
    },
    {
      id: 'easy_2',
      text: "What is the difference between HTML, CSS, and JavaScript in web development?",
      difficulty: 'easy' as const,
      timeLimit: 20,
      category: 'Web Fundamentals',
    },
    {
      id: 'easy_3',
      text: "What does API stand for and what is its purpose in web applications?",
      difficulty: 'easy' as const,
      timeLimit: 20,
      category: 'API Concepts',
    },
    {
      id: 'easy_4',
      text: "Can you name three popular web browsers and explain why testing across different browsers is important?",
      difficulty: 'easy' as const,
      timeLimit: 20,
      category: 'Web Development',
    },
  ],
  medium: [
    {
      id: 'medium_1',
      text: "Explain the concept of state in React. How do you manage state in functional components?",
      difficulty: 'medium' as const,
      timeLimit: 60,
      category: 'React State Management',
    },
    {
      id: 'medium_2',
      text: "What is Node.js and how does it differ from traditional server-side technologies? What are its main advantages?",
      difficulty: 'medium' as const,
      timeLimit: 60,
      category: 'Node.js Fundamentals',
    },
    {
      id: 'medium_3',
      text: "Describe the difference between SQL and NoSQL databases. When would you choose one over the other?",
      difficulty: 'medium' as const,
      timeLimit: 60,
      category: 'Database Concepts',
    },
    {
      id: 'medium_4',
      text: "What is the purpose of React hooks? Can you explain useState and useEffect with examples?",
      difficulty: 'medium' as const,
      timeLimit: 60,
      category: 'React Hooks',
    },
  ],
  hard: [
    {
      id: 'hard_1',
      text: "Design a scalable architecture for a real-time chat application. Consider database design, API endpoints, authentication, and real-time communication. What technologies would you use and why?",
      difficulty: 'hard' as const,
      timeLimit: 120,
      category: 'System Design',
    },
    {
      id: 'hard_2',
      text: "Explain how you would implement authentication and authorization in a React/Node.js application. Discuss JWT tokens, secure storage, and protection against common security vulnerabilities.",
      difficulty: 'hard' as const,
      timeLimit: 120,
      category: 'Security & Authentication',
    },
    {
      id: 'hard_3',
      text: "You have a React application that's performing poorly. Walk me through your debugging process. What tools would you use to identify performance bottlenecks and how would you optimize the application?",
      difficulty: 'hard' as const,
      timeLimit: 120,
      category: 'Performance Optimization',
    },
    {
      id: 'hard_4',
      text: "Design a Redux store structure for an e-commerce application with products, cart, user authentication, and order history. Explain your actions, reducers, and how you'd handle async operations.",
      difficulty: 'hard' as const,
      timeLimit: 120,
      category: 'State Management Architecture',
    },
  ],
};

/**
 * Generates a set of 6 interview questions (2 easy, 2 medium, 2 hard)
 * Returns questions in order of difficulty
 */
export const generateInterviewQuestions = (): Question[] => {
  const questions: Question[] = [];
  
  // Randomly select 2 easy questions
  const shuffledEasy = [...questionBank.easy].sort(() => Math.random() - 0.5);
  questions.push(...shuffledEasy.slice(0, 2));
  
  // Randomly select 2 medium questions
  const shuffledMedium = [...questionBank.medium].sort(() => Math.random() - 0.5);
  questions.push(...shuffledMedium.slice(0, 2));
  
  // Randomly select 2 hard questions
  const shuffledHard = [...questionBank.hard].sort(() => Math.random() - 0.5);
  questions.push(...shuffledHard.slice(0, 2));
  
  return questions;
};

/**
 * Validates if a question set meets the interview requirements
 */
export const validateQuestionSet = (questions: Question[]): boolean => {
  if (questions.length !== 6) return false;
  
  const easyCount = questions.filter(q => q.difficulty === 'easy').length;
  const mediumCount = questions.filter(q => q.difficulty === 'medium').length;
  const hardCount = questions.filter(q => q.difficulty === 'hard').length;
  
  return easyCount === 2 && mediumCount === 2 && hardCount === 2;
};

/**
 * Gets the total estimated time for a question set
 */
export const getTotalInterviewTime = (questions: Question[]): number => {
  return questions.reduce((total, question) => total + question.timeLimit, 0);
};

/**
 * Formats interview time for display
 */
export const formatInterviewTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
};