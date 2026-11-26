export interface Report {
  id: string;
  councilId: string;
  title: string;
  description: string;
  category: ReportCategory;
  severity: Severity;
  status: ReportStatus;
  submittedBy: string;
  submittedAt: string;
  evidence?: string;
  upvotes: number;
  comments: number;
}

export type ReportCategory = 
  | 'financial-mismanagement'
  | 'corruption'
  | 'abandoned-projects'
  | 'illegal-actions'
  | 'poor-service'
  | 'environmental'
  | 'planning-violations'
  | 'procurement-irregularities'
  | 'discrimination'
  | 'other';

export type Severity = 'critical' | 'major' | 'moderate' | 'minor';
export type ReportStatus = 'submitted' | 'investigating' | 'resolved' | 'dismissed' | 'escalated';

export interface CommunityAction {
  id: string;
  councilId: string;
  title: string;
  description: string;
  type: ActionType;
  date: string;
  location: string;
  organizer: string;
  participants: number;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
}

export type ActionType = 'protest' | 'legal-action' | 'petition' | 'meeting' | 'campaign' | 'foi-request';

export const categoryLabels: Record<ReportCategory, string> = {
  'financial-mismanagement': 'Financial Mismanagement',
  'corruption': 'Corruption / Bribery',
  'abandoned-projects': 'Abandoned Projects',
  'illegal-actions': 'Illegal Actions',
  'poor-service': 'Poor Service Delivery',
  'environmental': 'Environmental Damage',
  'planning-violations': 'Planning Violations',
  'procurement-irregularities': 'Procurement Irregularities',
  'discrimination': 'Discrimination',
  'other': 'Other'
};

export const severityLabels: Record<Severity, string> = {
  'critical': 'Critical - Immediate harm/illegal',
  'major': 'Major - Significant impact',
  'moderate': 'Moderate - Noticeable issues',
  'minor': 'Minor - Low impact'
};

export const sampleReports: Report[] = [
  {
    id: "r1",
    councilId: "birmingham",
    title: "Children's services data breach - 10,000 records exposed",
    description: "Sensitive records of children in care were left on an unsecured server for over 6 months. Council was aware but failed to act. ICO has been notified but no public statement made.",
    category: "illegal-actions",
    severity: "critical",
    status: "investigating",
    submittedBy: "ConcernedCitizen42",
    submittedAt: "2025-11-15",
    upvotes: 342,
    comments: 89
  },
  {
    id: "r2",
    councilId: "birmingham",
    title: "£50M IT project abandoned after 3 years with no deliverables",
    description: "The 'Digital Birmingham' transformation project has spent £50M over 3 years with no working system to show. No public explanation given. FOI request for project documents was refused.",
    category: "abandoned-projects",
    severity: "critical",
    status: "escalated",
    submittedBy: "TaxPayerWatch",
    submittedAt: "2025-10-28",
    upvotes: 567,
    comments: 134
  },
  {
    id: "r3",
    councilId: "manchester",
    title: "Council-owned housing sold below market value to connected developers",
    description: "Investigation reveals 47 council properties sold at 40-60% below market value to companies with directors connected to council officials. Pattern spanning 2022-2025.",
    category: "corruption",
    severity: "critical",
    status: "investigating",
    submittedBy: "HousingJusticeMcr",
    submittedAt: "2025-11-02",
    upvotes: 891,
    comments: 203
  },
  {
    id: "r4",
    councilId: "liverpool",
    title: "Systematic overcharging of council tax to vulnerable residents",
    description: "Evidence shows council tax system has been overcharging residents in Bands A-C by an average of £200/year for the past 4 years. Disproportionately affects low-income households.",
    category: "financial-mismanagement",
    severity: "major",
    status: "submitted",
    submittedBy: "FairTaxLiverpool",
    submittedAt: "2025-11-10",
    upvotes: 445,
    comments: 67
  },
  {
    id: "r5",
    councilId: "leeds",
    title: "Green belt land reclassified for luxury development",
    description: "120 acres of protected green belt land near Roundhay was quietly reclassified for development. Planning committee vote happened with minimal public notice. Developer donated to ruling party.",
    category: "planning-violations",
    severity: "major",
    status: "escalated",
    submittedBy: "LeedsGreenWatch",
    submittedAt: "2025-10-15",
    upvotes: 623,
    comments: 156
  },
  {
    id: "r6",
    councilId: "bristol",
    title: "Bus route cuts disproportionately affect disabled community",
    description: "15 bus routes serving disability centers and care homes cut without required equality impact assessment. Legal challenge being prepared.",
    category: "discrimination",
    severity: "major",
    status: "investigating",
    submittedBy: "BristolAccess",
    submittedAt: "2025-11-08",
    upvotes: 234,
    comments: 45
  },
  {
    id: "r7",
    councilId: "newcastle",
    title: "Library closures breach statutory consultation requirements",
    description: "8 libraries closed without the legally required public consultation. Judicial review application filed. Council claims 'emergency budget measures' exempt them from process.",
    category: "illegal-actions",
    severity: "major",
    status: "investigating",
    submittedBy: "NewcastleLibraries",
    submittedAt: "2025-11-01",
    upvotes: 512,
    comments: 98
  },
  {
    id: "r8",
    councilId: "nottingham",
    title: "Pothole repair contract given to company without competitive tender",
    description: "£3.2M highway repair contract awarded directly to a company registered 2 weeks prior. Director is brother-in-law of cabinet member for highways.",
    category: "procurement-irregularities",
    severity: "critical",
    status: "escalated",
    submittedBy: "NottsTransparency",
    submittedAt: "2025-10-22",
    upvotes: 734,
    comments: 178
  },
  {
    id: "r9",
    councilId: "brighton",
    title: "Homeless accommodation funds diverted to consultant fees",
    description: "£2.1M allocated for emergency homeless accommodation instead spent on external consultants. Meanwhile rough sleeping has increased 40% in the area.",
    category: "financial-mismanagement",
    severity: "critical",
    status: "investigating",
    submittedBy: "HousingFirstBNH",
    submittedAt: "2025-11-12",
    upvotes: 456,
    comments: 87
  },
  {
    id: "r10",
    councilId: "sheffield",
    title: "River pollution from untreated sewage - council aware for 2 years",
    description: "Internal memo reveals council knew about illegal sewage discharge into River Sheaf for 2 years but took no enforcement action. Environment Agency not notified until whistleblower went public.",
    category: "environmental",
    severity: "critical",
    status: "escalated",
    submittedBy: "SheffieldRivers",
    submittedAt: "2025-10-30",
    upvotes: 678,
    comments: 145
  },
  {
    id: "r11",
    councilId: "edinburgh",
    title: "Festival infrastructure spending 300% over budget",
    description: "Edinburgh Festival infrastructure project originally budgeted at £5M has now cost £15.5M with no end in sight. No revised business case published.",
    category: "financial-mismanagement",
    severity: "major",
    status: "investigating",
    submittedBy: "EdinTaxWatch",
    submittedAt: "2025-11-05",
    upvotes: 345,
    comments: 72
  },
  {
    id: "r12",
    councilId: "glasgow",
    title: "School building programme using unsafe cladding materials",
    description: "Three new school buildings found to contain cladding materials similar to those banned after Grenfell. Council continued occupancy despite fire safety warnings.",
    category: "illegal-actions",
    severity: "critical",
    status: "escalated",
    submittedBy: "GlasgowSchoolSafety",
    submittedAt: "2025-11-14",
    upvotes: 1203,
    comments: 267
  }
];

export const sampleActions: CommunityAction[] = [
  {
    id: "a1",
    councilId: "birmingham",
    title: "Protest: Demand accountability for abandoned IT project",
    description: "Rally outside Birmingham Council House demanding full transparency on the £50M Digital Birmingham project. Speakers include whistleblowers and digital rights experts.",
    type: "protest",
    date: "2025-12-14",
    location: "Council House, Victoria Square, Birmingham",
    organizer: "BirminghamTaxpayersUnited",
    participants: 234,
    status: "active"
  },
  {
    id: "a2",
    councilId: "manchester",
    title: "Legal Action: Challenge below-market housing sales",
    description: "Crowdfunded judicial review challenging the sale of council properties below market value. Legal team assembled, seeking 500 claimants.",
    type: "legal-action",
    date: "2025-12-01",
    location: "High Court, Manchester",
    organizer: "HousingJusticeMcr",
    participants: 489,
    status: "active"
  },
  {
    id: "a3",
    councilId: "nottingham",
    title: "Petition: Demand independent procurement investigation",
    description: "Petition to Secretary of State for Levelling Up requesting independent investigation into highways contract irregularities. Target: 10,000 signatures.",
    type: "petition",
    date: "2025-11-20",
    location: "Online + Town Hall drop-off",
    organizer: "NottsTransparency",
    participants: 7823,
    status: "active"
  },
  {
    id: "a4",
    councilId: "glasgow",
    title: "Emergency Meeting: School cladding safety crisis",
    description: "Community meeting to discuss the school cladding findings and organize parent action. Representatives from fire safety authority attending.",
    type: "meeting",
    date: "2025-11-28",
    location: "Glasgow City Halls, Candleriggs",
    organizer: "GlasgowSchoolSafety",
    participants: 156,
    status: "active"
  },
  {
    id: "a5",
    councilId: "sheffield",
    title: "River cleanup & protest march",
    description: "Community cleanup of affected river stretch followed by march to council offices demanding enforcement action against sewage discharge.",
    type: "protest",
    date: "2025-12-07",
    location: "Sheaf Square to Town Hall",
    organizer: "SheffieldRivers",
    participants: 345,
    status: "planning"
  },
  {
    id: "a6",
    councilId: "liverpool",
    title: "FOI Blitz: Request all council tax calculation documents",
    description: "Coordinated FOI request campaign demanding publication of all documents relating to council tax calculation methodology and overcharging evidence.",
    type: "foi-request",
    date: "2025-11-25",
    location: "Online (WhatDoTheyKnow)",
    organizer: "FairTaxLiverpool",
    participants: 567,
    status: "active"
  }
];
