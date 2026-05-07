export type TenderStatus = 'draft' | 'published' | 'evaluating' | 'completed';
export type CriterionType = 'financial' | 'experience' | 'technical' | 'compliance' | 'legal' | 'hr' | 'infrastructure';
export type BidderStatus = 'pending' | 'in_review' | 'eligible' | 'not_eligible' | 'review_required';
export type EvaluationVerdict = 'pass' | 'fail' | 'review';

export interface Tender {
  id: string;
  tenderNumber: string;
  title: string;
  issuingAuthority: string;
  category: string;
  status: TenderStatus;
  createdAt: any;
  updatedAt: any;
}

export interface Criterion {
  id: string;
  tenderId: string;
  type: CriterionType;
  text: string;
  isMandatory: boolean;
  threshold?: string;
  unit?: string;
  timeWindow?: string;
  documentRequired?: string;
  crossReferencedInChecklist?: boolean;
}

export interface Bidder {
  id: string;
  tenderId: string;
  userId: string;
  name: string;
  gstIn?: string;
  status: BidderStatus;
  createdAt: any;
}

export interface Evaluation {
  id: string;
  bidderId: string;
  criterionId: string;
  verdict: EvaluationVerdict;
  reason: string;
  foundValue?: string;
  evidenceText?: string;
  sourceDocument?: string;
  confidence: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'officer' | 'bidder';
  name?: string;
}

export interface AppDocument {
  id: string;
  parentId: string;
  parentType: 'tender' | 'bidder';
  fileName: string;
  fileType: string;
  url: string;
  processed: boolean;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  extractionResults?: {
    companyName?: string;
    registrationNumbers?: Record<string, string>;
    financials?: Record<string, any>;
    experienceCount?: number;
    extractedText?: string;
  };
}
