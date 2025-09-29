import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Clock, Play, Pause } from 'lucide-react';

const TimerDisplay = () => {
  const { currentSession, timeRemaining, isTimerRunning, isPaused } = useSelector((state: RootState) => state.interview);

  if (!currentSession) return null;

  const currentQuestion = currentSession.questions[currentSession.currentQuestionIndex];
  if (!currentQuestion) return null;

  const totalTime = currentQuestion.timeLimit;
  const progressPercentage = ((totalTime - timeRemaining) / totalTime) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    const percentage = (timeRemaining / totalTime) * 100;
    if (percentage > 50) return 'text-timer-easy';
    if (percentage > 20) return 'text-timer-medium';
    return 'text-timer-hard';
  };

  const getProgressColor = () => {
    const percentage = (timeRemaining / totalTime) * 100;
    if (percentage > 50) return 'bg-timer-easy';
    if (percentage > 20) return 'bg-timer-medium';
    return 'bg-timer-hard';
  };

  return (
    <Card className="w-48 bg-background/80 backdrop-blur-sm">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          {isPaused ? (
            <Pause className="h-4 w-4 text-warning" />
          ) : isTimerRunning ? (
            <Clock className="h-4 w-4 text-primary" />
          ) : (
            <Play className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="text-sm font-medium">
            {isPaused ? 'Paused' : 'Time Remaining'}
          </span>
        </div>
        
        <div className="space-y-2">
          <div className={`text-2xl font-bold text-center ${getTimerColor()}`}>
            {formatTime(timeRemaining)}
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${getProgressColor()}`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
          
          <div className="text-xs text-muted-foreground text-center">
            {currentSession.status === 'completed' 
              ? `Completed all ${currentSession.questions.length} questions`
              : `Question ${currentSession.currentQuestionIndex + 1} of ${currentSession.questions.length}`
            }
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TimerDisplay;