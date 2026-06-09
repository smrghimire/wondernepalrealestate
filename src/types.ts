export interface PropertyListing {
  id: string;
  title: string;
  price: number; // in Lakhs or Crores or direct numbers (e.g., 25000000 for 2.5 Crore)
  priceFormatted: string; // e.g. "2.5 Crore", "85 Lakhs", "45,000 / month"
  location: string; // e.g., "Baluwatar, Kathmandu", "Jhamsikhel, Lalitpur"
  type: 'House' | 'Apartment' | 'Land' | 'Commercial';
  beds?: number;
  baths?: number;
  area: string; // e.g. "4 Aana 2 Paisa", "1450 Sq. Ft."
  status: 'Verified' | 'Under Review' | 'Sold';
  imageUrl: string;
  monthlyIncome: number; // Expected monthly rental income in NPR
  totalCostEstimate: number; // Estimated acquisition + closing costs
  refurbishEstimate: number; // Expected renovation cost in NPR
  description: string;
  featured: boolean;
  feasibilityScore: number; // 0 to 100 based on standard metrics
}

export type TeamRole = 'Engineer' | 'Valuator' | 'Designer' | 'Lawyer' | 'IT Professional' | 'Adviser';

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  title: string;
  valueProvided: string; // Explicitly state the direct value they bring to clients
  imageUrl: string;
}

export interface LoanPartner {
  id: string;
  bankName: string;
  type: 'Commercial A-Grade' | 'B-Grade' | 'Microfinance';
  interestRateRange: string;
  maxTenureYears: number;
}

export interface WebsiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  companyDescription: string;
  verificationStandardIntro: string;
  loanFaqIntro: string;
  refurbishIntro: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
}

export interface SiteData {
  listings: PropertyListing[];
  team: TeamMember[];
  loans: LoanPartner[];
  settings: WebsiteSettings;
}
