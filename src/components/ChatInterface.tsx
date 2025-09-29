import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Bot, User, Trophy, Clock } from 'lucide-react';
import { submitAnswer, updateTimer, setInterviewScore } from '@/store/slices/interviewSlice';
import { addInterviewSession } from '@/store/slices/candidateSlice';
import { generateAIScore, generateAISummary } from '@/utils/aiUtils';

interface ChatMessage {
  id: string;
  type: 'bot' | 'user' | 'system';
  content: string;
  timestamp: number;
  questionId?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

const ChatInterface = () => {
  const dispatch = useDispatch();
  const { currentSession, timeRemaining, isTimerRunning, isPaused } = useSelector((state: RootState) => state.interview);
  const { currentCandidate } = useSelector((state: RootState) => state.candidate);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isTimerRunning && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        dispatch(updateTimer(timeRemaining - 1));
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isTimerRunning, isPaused, timeRemaining, dispatch]);

  // Auto-submit when timer runs out
  useEffect(() => {
    if (timeRemaining === 0 && currentSession?.status === 'in-progress') {
      handleSubmitAnswer();
    }
  }, [timeRemaining, currentSession?.currentQuestionIndex]);

  // Initialize chat when session starts
  useEffect(() => {
    if (currentSession && messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        type: 'system',
        content: `Welcome to your AI-powered interview, ${currentCandidate?.name}! You'll be asked 6 questions: 2 Easy (20s each), 2 Medium (60s each), and 2 Hard (120s each). Good luck!`,
        timestamp: Date.now(),
      };

      const firstQuestion = currentSession.questions[0];
      if (firstQuestion) {
        const questionMessage: ChatMessage = {
          id: firstQuestion.id,
          type: 'bot',
          content: firstQuestion.text,
          timestamp: Date.now(),
          questionId: firstQuestion.id,
          difficulty: firstQuestion.difficulty,
        };
        
        setMessages([welcomeMessage, questionMessage]);
        setStartTime(Date.now());
      }
    }
  }, [currentSession, currentCandidate, messages.length]);

  // Add new question when moving to next
  useEffect(() => {
    if (currentSession && currentSession.currentQuestionIndex < currentSession.questions.length) {
      const currentQuestion = currentSession.questions[currentSession.currentQuestionIndex];
      const existingMessage = messages.find(m => m.questionId === currentQuestion.id);
      
      if (!existingMessage && messages.length > 0) {
        const questionMessage: ChatMessage = {
          id: currentQuestion.id,
          type: 'bot',
          content: currentQuestion.text,
          timestamp: Date.now(),
          questionId: currentQuestion.id,
          difficulty: currentQuestion.difficulty,
        };
        
        setMessages(prev => [...prev, questionMessage]);
        setStartTime(Date.now());
      }
    }
  }, [currentSession?.currentQuestionIndex, messages]);

  // Handle interview completion
  useEffect(() => {
    if (currentSession?.status === 'completed' && !currentSession.totalScore) {
      handleInterviewCompletion();
    }
  }, [currentSession?.status]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmitAnswer = () => {
    if (!currentSession) return;

    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    const currentQuestion = currentSession.questions[currentSession.currentQuestionIndex];

    // Add user message
    const userMessage: ChatMessage = {
      id: `answer_${Date.now()}`,
      type: 'user',
      content: currentAnswer.trim() || '[No answer provided - time expired]',
      timestamp: Date.now(),
      questionId: currentQuestion.id,
    };

    setMessages(prev => [...prev, userMessage]);

    // Submit answer to Redux
    dispatch(submitAnswer({
      answer: currentAnswer.trim() || '[No answer provided - time expired]',
      timeSpent,
    }));

    setCurrentAnswer('');
  };

  const handleInterviewCompletion = async () => {
    if (!currentSession || !currentCandidate) return;

    // Generate AI score and summary
    const totalScore = generateAIScore(currentSession.answers, currentSession.questions);
    const aiSummary = generateAISummary(currentSession.answers, currentSession.questions, totalScore);

    // Update interview session
    dispatch(setInterviewScore({ totalScore, aiSummary }));

    // Add to candidate's interview sessions
    dispatch(addInterviewSession({
      candidateId: currentCandidate.id,
      session: {
        ...currentSession,
        totalScore,
        aiSummary,
        status: 'completed',
        endTime: Date.now(),
      },
    }));

    // Add completion message
    const completionMessage: ChatMessage = {
      id: 'completion',
      type: 'system',
      content: `🎉 Interview completed! Your final score is ${totalScore}%. ${aiSummary}`,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, completionMessage]);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-timer-easy text-white';
      case 'medium':
        return 'bg-timer-medium text-white';
      case 'hard':
        return 'bg-timer-hard text-white';
      default:
        return 'bg-muted';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentSession) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-6 text-center">
            <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Ready to Start?</h3>
            <p className="text-muted-foreground">
              Upload your resume to begin the AI-powered interview process.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.type === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.type !== 'user' && (
                <div className="flex-shrink-0">
                  {message.type === 'bot' ? (
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                      <Trophy className="h-4 w-4 text-accent-foreground" />
                    </div>
                  )}
                </div>
              )}

              <div
                className={`max-w-[70%] rounded-lg px-4 py-2 ${
                  message.type === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : message.type === 'system'
                    ? 'bg-accent/10 border border-accent/20 text-accent-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {message.difficulty && (
                  <Badge className={`${getDifficultyColor(message.difficulty)} mb-2`}>
                    {message.difficulty.toUpperCase()}
                  </Badge>
                )}
                <p className="whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </p>
              </div>

              {message.type === 'user' && (
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                    <User className="h-4 w-4 text-secondary-foreground" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Answer Input */}
      {currentSession.status === 'in-progress' && !isPaused && (
        <div className="border-t border-border/50 p-4 bg-background/50 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Time remaining: {formatTime(timeRemaining)}
            </span>
          </div>
          
          <div className="flex gap-2">
            <Textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="flex-1 min-h-[80px] resize-none"
              disabled={timeRemaining === 0}
            />
            <Button
              onClick={handleSubmitAnswer}
              disabled={!currentAnswer.trim() || timeRemaining === 0}
              className="self-end"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Interview Completed */}
      {currentSession.status === 'completed' && (
        <div className="border-t border-border/50 p-4 bg-accent/5">
          <div className="text-center">
            <Trophy className="h-8 w-8 mx-auto mb-2 text-accent" />
            <p className="font-semibold text-accent">Interview Completed!</p>
            <p className="text-sm text-muted-foreground">
              Thank you for your time. You can view your results in the dashboard.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;