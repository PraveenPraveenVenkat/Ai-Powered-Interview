import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Users } from 'lucide-react';
import IntervieweeView from './IntervieweeView';
import InterviewerDashboard from './InterviewerDashboard';

const InterviewAssistant = () => {
  const [activeTab, setActiveTab] = useState('interviewee');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            AI-Powered Interview Assistant
          </h1>
          <p className="text-muted-foreground text-lg">
            Swipe Internship Assignment - Full-Stack React/Node Interview Platform
          </p>
        </div>

        {/* Main Interface */}
        <Card className="w-full max-w-7xl mx-auto bg-card/80 backdrop-blur-sm border-border/50 shadow-lg">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-border/50 bg-muted/30 p-4 rounded-t-lg">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-background/80 backdrop-blur-sm">
                <TabsTrigger 
                  value="interviewee" 
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <MessageCircle className="h-4 w-4" />
                  Interviewee
                  <Badge variant="secondary" className="ml-1 text-xs">
                    Chat
                  </Badge>
                </TabsTrigger>
                <TabsTrigger 
                  value="interviewer"
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <Users className="h-4 w-4" />
                  Interviewer
                  <Badge variant="secondary" className="ml-1 text-xs">
                    Dashboard
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="interviewee" className="m-0 border-0 p-0">
              <IntervieweeView />
            </TabsContent>

            <TabsContent value="interviewer" className="m-0 border-0 p-0">
              <InterviewerDashboard />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default InterviewAssistant;