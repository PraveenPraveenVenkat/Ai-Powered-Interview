import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useDispatch } from 'react-redux';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { setCurrentCandidate } from '@/store/slices/candidateSlice';
import { startInterview } from '@/store/slices/interviewSlice';
import { generateInterviewQuestions } from '@/utils/interviewUtils';
import { useToast } from '@/hooks/use-toast';

interface ExtractedInfo {
  name: string;
  email: string;
  phone: string;
}

const ResumeUpload = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedInfo, setExtractedInfo] = useState<ExtractedInfo>({
    name: '',
    email: '',
    phone: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF or DOCX file.",
        variant: "destructive",
      });
      return;
    }

    setUploadedFile(file);
    setIsProcessing(true);
    setProgress(0);

    try {
      // Simulate file processing and extraction
      setProcessingStep('Reading resume...');
      setProgress(25);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProcessingStep('Extracting information...');
      setProgress(50);
      
      // Simulate extraction (in real app, this would use a PDF parser or AI service)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock extracted data - in real app, this would come from actual extraction
      const mockExtracted = {
        name: '', // Leave empty to test the form flow
        email: '',
        phone: '',
      };
      
      setExtractedInfo(mockExtracted);
      setProcessingStep('Processing complete!');
      setProgress(100);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setIsProcessing(false);
      setShowForm(true);
      
      toast({
        title: "Resume uploaded successfully",
        description: "Please review and complete the extracted information.",
      });
      
    } catch (error) {
      setIsProcessing(false);
      toast({
        title: "Processing failed",
        description: "Failed to process the resume. Please try again.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
  });

  const validateAndStart = () => {
    const newErrors = [];
    
    if (!extractedInfo.name.trim()) newErrors.push('Name is required');
    if (!extractedInfo.email.trim()) newErrors.push('Email is required');
    if (!extractedInfo.phone.trim()) newErrors.push('Phone is required');
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (extractedInfo.email && !emailRegex.test(extractedInfo.email)) {
      newErrors.push('Please enter a valid email address');
    }
    
    setErrors(newErrors);
    
    if (newErrors.length === 0) {
      // Create candidate profile
      const candidateProfile = {
        id: `candidate_${Date.now()}`,
        name: extractedInfo.name,
        email: extractedInfo.email,
        phone: extractedInfo.phone,
        resumeFile: uploadedFile,
        createdAt: Date.now(),
      };
      
      dispatch(setCurrentCandidate(candidateProfile));
      
      // Generate questions and start interview
      const questions = generateInterviewQuestions();
      dispatch(startInterview({
        candidateId: candidateProfile.id,
        questions,
      }));
      
      toast({
        title: "Interview starting!",
        description: "Good luck with your interview!",
      });
    }
  };

  if (isProcessing) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Processing Resume
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{processingStep}</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          <p className="text-sm text-muted-foreground">
            Please wait while we extract your information...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (showForm) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-accent" />
            Review Your Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please fix the following errors:
                <ul className="list-disc list-inside mt-2">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-3">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={extractedInfo.name}
                onChange={(e) => setExtractedInfo(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
                className={errors.some(e => e.includes('Name')) ? 'border-destructive' : ''}
              />
            </div>
            
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={extractedInfo.email}
                onChange={(e) => setExtractedInfo(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Enter your email address"
                className={errors.some(e => e.includes('Email') || e.includes('email')) ? 'border-destructive' : ''}
              />
            </div>
            
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                value={extractedInfo.phone}
                onChange={(e) => setExtractedInfo(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Enter your phone number"
                className={errors.some(e => e.includes('Phone')) ? 'border-destructive' : ''}
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={validateAndStart} className="flex-1">
              Start Interview
            </Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          Upload Your Resume
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
        >
          <input {...getInputProps()} />
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          {isDragActive ? (
            <p className="text-primary font-medium">Drop your resume here...</p>
          ) : (
            <div>
              <p className="font-medium mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-muted-foreground">
                PDF or DOCX files only (Max 10MB)
              </p>
            </div>
          )}
        </div>
        
        <div className="mt-4 text-xs text-muted-foreground">
          <p>We'll extract your name, email, and phone number from your resume.</p>
          <p>If any information is missing, you'll be able to fill it in manually.</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResumeUpload;