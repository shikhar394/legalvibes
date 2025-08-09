"use client";

import { Badge } from "@/components/ui/badge";

interface CaseData {
  title: string;
  client: string;
  status: "active" | "pending" | "closed";
  lastActivity: string;
  complaintsCount: number;
  messagesCount: number;
  jurySize: number;
  caseTheoryStatus: "complete" | "incomplete" | "pending";
}

interface CaseInfoBarProps {
  caseData: CaseData;
  activeTab: string;
}

const statusColors = {
  active: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  closed: "bg-gray-100 text-gray-800",
};

const theoryStatusColors = {
  complete: "bg-green-100 text-green-800",
  incomplete: "bg-red-100 text-red-800",
  pending: "bg-yellow-100 text-yellow-800",
};

export function CaseInfoBar({ caseData }: Omit<CaseInfoBarProps, 'activeTab'>) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-4 ml-64">
        {/* Left side - Case Info */}
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{caseData.title}</h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-sm text-gray-600">Client: {caseData.client}</p>
              <p className="text-xs text-gray-500">Last activity: {caseData.lastActivity}</p>
            </div>
          </div>
          
          {/* Case Stats */}
          {/* <div className="flex items-center gap-6 ml-8">
            <div className="text-sm">
              <span className="text-gray-500">Complaints:</span>
              <span className="font-medium text-gray-900 ml-1">{caseData.complaintsCount}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Messages:</span>
              <span className="font-medium text-gray-900 ml-1">{caseData.messagesCount}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Jury Members:</span>
              <span className="font-medium text-gray-900 ml-1">{caseData.jurySize}</span>
            </div>
          </div> */}
        </div>

        {/* Right side - Status Badges */}
        <div className="flex items-center gap-2">
          <Badge className={statusColors[caseData.status]}>
            {caseData.status.charAt(0).toUpperCase() + caseData.status.slice(1)}
          </Badge>
          <Badge className={theoryStatusColors[caseData.caseTheoryStatus]}>
            Case Theory: {caseData.caseTheoryStatus.charAt(0).toUpperCase() + caseData.caseTheoryStatus.slice(1)}
          </Badge>
        </div>
      </div>
    </div>
  );
}