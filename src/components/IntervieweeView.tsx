import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Clock, Play, Pause } from 'lucide-react';
import ResumeUpload from './ResumeUpload';
import ChatInterface from './ChatInterface';
import TimerDisplay from './TimerDisplay';
import { pauseInterview, resumeInterview } from '@/store/slices/interviewSlice';

const IntervieweeView = () => {
  const dispatch = useDispatch();
  const { currentCandidate } = useSelector((state: RootState) => state.candidate);
  const { currentSession, isTimerRunning, isPaused } = useSelector((state: RootState) => state.interview);
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);

  // Check for existing incomplete session on component mount
  useEffect(() => {
    if (currentSession && currentSession.status === 'paused') {
      setShowWelcomeBack(true);
    }
  }, [currentSession]);

  const handlePauseResume = () => {
    if (isPaused) {
      dispatch(resumeInterview());
    } else {
      dispatch(pauseInterview());
    }
  };

  const getProgressPercentage = () => {
    if (!currentSession) return 0;
    return (currentSession.currentQuestionIndex / currentSession.questions.length) * 100;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-timer-easy';
      case 'medium':
        return 'bg-timer-medium';
      case 'hard':
        return 'bg-timer-hard';
      default:
        return 'bg-muted';
    }
  };

  // Show resume upload if no candidate profile exists
  if (!currentCandidate) {
    return (
      <div className="p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold mb-2">Welcome to Your Interview</h2>
            <p className="text-muted-foreground">
              Please upload your resume to get started. We'll extract your information and begin the interview process.
            </p>
          </div>
          <ResumeUpload />
        </div>
      </div>
    );
  }

  // Show welcome back modal
  if (showWelcomeBack) {
    return (
      <div className="p-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              Welcome Back!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              You have an incomplete interview session. Would you like to continue where you left off?
            </p>
            <div className="flex gap-2">
              <Button 
                onClick={() => {
                  setShowWelcomeBack(false);
                  dispatch(resumeInterview());
                }}
                className="flex-1"
              >
                Continue Interview
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowWelcomeBack(false)}
                className="flex-1"
              >
                Start Over
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-[80vh] flex flex-col">
      {/* Interview Header */}
      {currentSession && (
        <div className="border-b border-border/50 p-4 bg-muted/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Interview Session</h3>
              <p className="text-sm text-muted-foreground">
                {currentSession.status === 'completed' 
                  ? `Completed all ${currentSession.questions.length} questions`
                  : `Question ${currentSession.currentQuestionIndex + 1} of ${currentSession.questions.length}`
                }
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePauseResume}
                className="flex items-center gap-2"
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {isPaused ? 'Resume' : 'Pause'}
              </Button>
              <TimerDisplay />
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{Math.round(getProgressPercentage())}%</span>
            </div>
            <Progress value={getProgressPercentage()} className="h-2" />
          </div>

          {/* Difficulty Indicator */}
          {currentSession.questions[currentSession.currentQuestionIndex] && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-sm text-muted-foreground">Difficulty:</span>
              <Badge 
                className={`${getDifficultyColor(
                  currentSession.questions[currentSession.currentQuestionIndex].difficulty
                )} text-white`}
              >
                {currentSession.questions[currentSession.currentQuestionIndex].difficulty.toUpperCase()}
              </Badge>
            </div>
          )}
        </div>
      )}

      {/* Chat Interface */}
      <div className="flex-1 overflow-hidden">
        <ChatInterface />
      </div>
    </div>
  );
};

export default IntervieweeView;