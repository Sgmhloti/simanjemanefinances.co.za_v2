import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X, ArrowLeft, ArrowRight, Upload, FileText, CheckCircle } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// Validation schemas
const personalInfoSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters").max(50, "First name too long"),
  lastName: z.string().min(2, "Last name must be at least 2 characters").max(50, "Last name too long"),
  idNumber: z.string().regex(/^\d{13}$/, "ID number must be exactly 13 digits"),
  email: z.string().email("Invalid email address").max(255, "Email too long"),
  phone: z.string().regex(/^0\d{9}$/, "Phone number must be 10 digits starting with 0"),
  address: z.string().min(10, "Address must be at least 10 characters").max(200, "Address too long"),
  city: z.string().optional(),
  postalCode: z.string().optional(),
});

const employmentInfoSchema = z.object({
  employmentStatus: z.string().min(1, "Employment status is required"),
  monthlyIncome: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0 && num < 10000000;
  }, "Monthly income must be a valid positive number"),
  companyName: z.string().optional(),
  position: z.string().optional(),
  employmentDuration: z.string().optional(),
});

// ✅ Updated: No minimum, only max 10,000
const loanDetailsSchema = z.object({
  desiredAmount: z.number().max(10000, "Maximum loan amount is R10,000"),
});

const termsSchema = z.object({
  agreeToTerms: z.boolean().refine((val) => val === true, "You must agree to the terms and conditions"),
});

interface LoanApplicationFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialAmount?: number;
}

interface PersonalInfo {
  firstName: string;
  lastName: string;
  idNumber: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

interface EmploymentInfo {
  employmentStatus: string;
  companyName: string;
  position: string;
  monthlyIncome: string;
  employmentDuration: string;
}

interface DocumentInfo {
  idDocument: File | null;
  bankStatement: File | null;
  payslip: File | null;
  proofOfResidence: File | null;
}

interface LoanDetails {
  desiredAmount: number;
  agreeToTerms: boolean;
}

const LoanApplicationForm = ({ isOpen, onClose, initialAmount = 0 }: LoanApplicationFormProps) => {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isReturningCustomer, setIsReturningCustomer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loanDetails, setLoanDetails] = useState<LoanDetails>({
    desiredAmount: initialAmount,
    agreeToTerms: false,
  });

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    firstName: "",
    lastName: "",
    idNumber: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [employmentInfo, setEmploymentInfo] = useState<EmploymentInfo>({
    employmentStatus: "",
    companyName: "",
    position: "",
    monthlyIncome: "",
    employmentDuration: "",
  });

  const [documentInfo, setDocumentInfo] = useState<DocumentInfo>({
    idDocument: null,
    bankStatement: null,
    payslip: null,
    proofOfResidence: null,
  });

  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [loanTerm] = useState(1); // Fixed at 1 month

  useEffect(() => {
    if (isOpen) {
      checkPreviousApplications();
    }
  }, [isOpen]);

  const checkPreviousApplications = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsReturningCustomer(false);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'approved')
        .order('created_at', { ascending: true })
        .limit(1);

      if (error) throw error;
      setIsReturningCustomer(data && data.length > 0);
    } catch {
      setIsReturningCustomer(false);
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = isReturningCustomer ? 1 : 4;
  const progress = (currentStep / totalSteps) * 100;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      if (validateStep(currentStep)) setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleFileUpload = async (field: keyof DocumentInfo, file: File | null) => {
    if (!file) {
      setDocumentInfo(prev => ({ ...prev, [field]: null }));
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({ title: "File Too Large", description: "File must be below 10MB", variant: "destructive" });
      return;
    }

    setUploadingDoc(field);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Login Required", description: "Please log in first", variant: "destructive" });
        setUploadingDoc(null);
        return;
      }

      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      const fileName = `${user.id}/temp_${timestamp}/${field}_${timestamp}.${fileExt}`;

      const { error } = await supabase.storage
        .from('client_documents')
        .upload(fileName, file);

      if (error) throw error;

      setDocumentInfo(prev => ({ ...prev, [field]: file }));
      setDocumentUrls(prev => ({ ...prev, [field]: fileName }));

      toast({ title: "Upload Successful", description: `${file.name} uploaded` });
    } catch {
      toast({ title: "Upload Failed", description: "Try again", variant: "destructive" });
    } finally {
      setUploadingDoc(null);
    }
  };

  const validateStep = (step: number): boolean => {
    setErrors({});
    try {
      if (step === 1) {
        personalInfoSchema.parse(personalInfo);
        loanDetailsSchema.parse(loanDetails);
      } else if (step === 2) {
        employmentInfoSchema.parse(employmentInfo);
      } else if (step === 4) {
        termsSchema.parse({ agreeToTerms: loanDetails.agreeToTerms });
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          newErrors[path] = err.message;
        });
        setErrors(newErrors);
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
      return false;
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return loanDetails.desiredAmount > 0 && loanDetails.desiredAmount <= 10000 &&
          personalInfo.firstName && personalInfo.lastName &&
          personalInfo.idNumber && personalInfo.email &&
          personalInfo.phone && personalInfo.address;
      case 2:
        return employmentInfo.employmentStatus && employmentInfo.monthlyIncome;
      case 3:
        return documentInfo.idDocument && documentInfo.bankStatement;
      case 4:
        return loanDetails.agreeToTerms;
      default:
        return false;
    }
  };

  const renderAmountInput = () => (
    <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mb-4">
      <Label className="text-primary font-semibold text-lg">Loan Amount *</Label>
      <div className="mt-3">
        <Input
          type="number"
          value={loanDetails.desiredAmount}
          onChange={(e) => {
            const value = Number(e.target.value);
            setLoanDetails(prev => ({
              ...prev,
              desiredAmount: value > 10000 ? 10000 : value
            }));
          }}
          max={10000}
          className="text-xl font-bold"
          placeholder="Enter loan amount"
        />
        <p className="text-gray-400 text-sm mt-2">Enter any amount up to R10,000</p>
      </div>
    </div>
  );

  const renderReturningCustomerForm = () => (
    <div className="space-y-6">
      <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mb-4">
        <h3 className="text-primary font-semibold text-lg mb-2">Welcome Back!</h3>
        <p className="text-gray-300 text-sm">We have your information on file. Just tell us about your new loan.</p>
      </div>

      {renderAmountInput()}

      <div className="flex items-start space-x-3 p-4 bg-primary/10 border border-primary/30 rounded-lg">
        <Checkbox
          id="terms-returning"
          checked={loanDetails.agreeToTerms}
          onCheckedChange={(checked) => setLoanDetails(prev => ({ ...prev, agreeToTerms: checked as boolean }))}
        />
        <div className="grid gap-1.5 leading-none">
          <Label htmlFor="terms-returning" className="text-gray-300 font-medium cursor-pointer">
            I acknowledge the Terms & Conditions *
          </Label>
          <p className="text-xs text-gray-400">You must agree to the terms and conditions to submit</p>
        </div>
      </div>
    </div>
  );

  // -- rest of the rendering functions (personal info, employment info, documents, terms) remain unchanged --
  // (omitted here for brevity; no changes are needed there)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-black border-primary/30">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-primary">Loan Application</DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="text-gray-400 hover:text-white">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
              <span>Step {currentStep} of {totalSteps}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        </DialogHeader>

        <Card className="bg-gray-900 border-primary/30 mt-6">
          <CardHeader>
            <CardTitle className="text-primary">
              {isReturningCustomer ? "New Loan Application" : "Loan Application Form"}
            </CardTitle>
            <CardDescription className="text-gray-400">
              {isReturningCustomer
                ? "Apply for a new loan with your existing profile"
                : "Provide details to apply for your first loan"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isReturningCustomer ? renderReturningCustomerForm() : renderAmountInput()}
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};

export default LoanApplicationForm;
