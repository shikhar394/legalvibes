"use client";

import { useState } from "react";
import { AppSidebar } from "@/components/sidebar";
import { ContentArea } from "@/components/content-area";
import { TopNav } from "@/components/top-nav";
import { CaseInfoBar } from "@/components/case-info-bar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useParams } from "next/navigation";

// Same case data as in the home page
const allCases = [
  {
    id: "case-001",
    title: "Johnson vs. MegaCorp Industries",
    client: "Sarah Johnson",
    status: "active" as const,
    lastActivity: "2 hours ago",
    complaintsCount: 3,
    messagesCount: 45,
    jurySize: 12,
    caseTheoryStatus: "complete" as const,
  },
  {
    id: "case-002",
    title: "Smith Family Estate Dispute",
    client: "Robert Smith",
    status: "pending" as const,
    lastActivity: "1 day ago",
    complaintsCount: 1,
    messagesCount: 23,
    jurySize: 8,
    caseTheoryStatus: "incomplete" as const,
  },
  {
    id: "case-003",
    title: "Environmental Impact Lawsuit",
    client: "Green Earth Coalition",
    status: "active" as const,
    lastActivity: "3 hours ago",
    complaintsCount: 5,
    messagesCount: 78,
    jurySize: 12,
    caseTheoryStatus: "pending" as const,
  },
  {
    id: "case-004",
    title: "Intellectual Property Infringement",
    client: "TechStart Inc.",
    status: "active" as const,
    lastActivity: "30 minutes ago",
    complaintsCount: 2,
    messagesCount: 12,
    jurySize: 6,
    caseTheoryStatus: "complete" as const,
  },
  {
    id: "case-005",
    title: "Medical Malpractice Case",
    client: "Jennifer Martinez",
    status: "closed" as const,
    lastActivity: "1 week ago",
    complaintsCount: 4,
    messagesCount: 156,
    jurySize: 12,
    caseTheoryStatus: "complete" as const,
  },
];

export default function CasePage() {
  const [activeTab, setActiveTab] = useState("complaint");
  const params = useParams();
  const caseId = params.id as string;
  
  // Find the case data based on the ID from the URL
  const caseData = allCases.find(c => c.id === caseId);
  
  // Redirect to home if case not found
  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopNav 
          showBackButton={true} 
          backButtonLabel="Back to Cases" 
          backButtonHref="/" 
        />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Case Not Found</h1>
            <p className="text-gray-600 mb-4">The requested case could not be found.</p>
            <Link href="/">
              <Button>
                Back to Cases
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="h-screen w-screen bg-gray-50 flex flex-col overflow-hidden">
        {/* 1. Top Navigation Bar */}
        <TopNav 
          showBackButton={true} 
          backButtonLabel="Back to Cases" 
          backButtonHref="/" 
          showSidebarToggle={true}
        />
        
        {/* 2. Case Information Bar */}
                       <CaseInfoBar caseData={caseData} />
        
        {/* 3. Content Area */}
        <div className="flex flex-1 w-full overflow-hidden">
          <AppSidebar activeTab={activeTab} onTabChange={setActiveTab} />
          <main className="flex-1 overflow-auto">
            <ContentArea activeTab={activeTab} />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}