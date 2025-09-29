import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, Mail, Phone, Calendar, Trophy, Clock, FileText, MessageCircle } from 'lucide-react';

interface CandidateDetailsProps {
  candidateId: string;
}

const CandidateDetails = ({ candidateId }: CandidateDetailsProps) => {
  const { candidates } = useSelector((state: RootState) => state.candidate);
  
  const candidate = candidates.find(c => c.profile.id === candidateId);
  
  if (!candidate) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Candidate not found.</p>
      </div>
    );
  }

  const { profile, interviewSessions, finalScore, finalAiSummary, status } = candidate;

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-accent text-accent-foreground">Completed</Badge>;
      case 'interviewed':
        return <Badge variant="secondary">Interviewed</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const latestSession = interviewSessions[interviewSessions.length - 1];

  return (
    <div className="space-y-6">
      {/* Candidate Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Candidate Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{profile.name}</p>
                <p className="text-sm text-muted-foreground">Full Name</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{profile.email}</p>
                <p className="text-sm text-muted-foreground">Email Address</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{profile.phone}</p>
                <p className="text-sm text-muted-foreground">Phone Number</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">
                  {new Date(profile.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm text-muted-foreground">Application Date</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Status:</span>
            {getStatusBadge(status)}
          </div>
          
          {profile.resumeFile && (
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{profile.resumeFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(profile.resumeFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interview Performance */}
      {finalScore !== undefined && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Interview Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{finalScore}%</div>
                <p className="text-sm text-muted-foreground">Final Score</p>
              </div>
              
              {latestSession && (
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold">
                      {latestSession.questions.length}
                    </div>
                    <p className="text-sm text-muted-foreground">Questions</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-lg font-semibold">
                      {latestSession.endTime && latestSession.startTime
                        ? formatTime(Math.floor((latestSession.endTime - latestSession.startTime) / 1000))
                        : 'N/A'}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                  </div>
                </div>
              )}
            </div>
            
            {finalAiSummary && (
              <div>
                <h4 className="font-medium mb-2">AI Summary</h4>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  {finalAiSummary}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Interview History */}
      {latestSession && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Interview Chat History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-4">
                {latestSession.questions.map((question, index) => {
                  const answer = latestSession.answers.find(a => a.questionId === question.id);
                  
                  return (
                    <div key={question.id} className="space-y-2">
                      <div className="flex items-start gap-3">
                        <Badge className={getDifficultyColor(question.difficulty)}>
                          Q{index + 1}
                        </Badge>
                        <div className="flex-1">
                          <p className="font-medium">{question.text}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{question.difficulty}</Badge>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {question.timeLimit}s limit
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {answer && (
                        <div className="ml-8 p-3 bg-muted/30 rounded-lg">
                          <p className="text-sm">{answer.answer}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>Time spent: {formatTime(answer.timeSpent)}</span>
                            <span>
                              Submitted: {new Date(answer.timestamp).toLocaleTimeString()}
                            </span>
                            {answer.score && (
                              <span className="font-medium">Score: {answer.score}%</span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {index < latestSession.questions.length - 1 && (
                        <Separator className="my-4" />
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CandidateDetails;