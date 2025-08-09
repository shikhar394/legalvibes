"use client";

import { Button } from "@/components/ui/button";
import { CaseCard } from "@/components/case-card";
import { TopNav } from "@/components/top-nav";
import { Plus } from "lucide-react";

// Mock data for active cases
const activeCases = [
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

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Active Cases</h1>
            <p className="text-gray-600">Manage and track your legal cases</p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Case
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 border">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {activeCases.filter(c => c.status === 'active').length}
            </div>
            <div className="text-sm text-gray-600">Active Cases</div>
          </div>
          <div className="bg-white rounded-lg p-6 border">
            <div className="text-2xl font-bold text-yellow-600 mb-1">
              {activeCases.filter(c => c.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">Pending Cases</div>
          </div>
          <div className="bg-white rounded-lg p-6 border">
            <div className="text-2xl font-bold text-gray-600 mb-1">
              {activeCases.filter(c => c.status === 'closed').length}
            </div>
            <div className="text-sm text-gray-600">Closed Cases</div>
          </div>
          <div className="bg-white rounded-lg p-6 border">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {activeCases.reduce((sum, c) => sum + c.messagesCount, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Messages</div>
          </div>
        </div>

        {/* Cases Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {activeCases.map((caseData) => (
            <CaseCard key={caseData.id} {...caseData} />
          ))}
        </div>
      </div>
    </div>
  );
}