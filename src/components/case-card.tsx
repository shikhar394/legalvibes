"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, MessageSquare, Users, MoreHorizontal } from "lucide-react";
import Link from "next/link";

interface CaseCardProps {
  id: string;
  title: string;
  client: string;
  status: "active" | "pending" | "closed";
  lastActivity: string;
  complaintsCount: number;
  messagesCount: number;
  jurySize: number;
  caseTheoryStatus: "complete" | "incomplete" | "pending";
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

export function CaseCard({
  id,
  title,
  client,
  status,
  lastActivity,
  complaintsCount,
  messagesCount,
  jurySize,
  caseTheoryStatus,
}: CaseCardProps) {
  return (
    <Card className="p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
              <p className="text-sm text-gray-600 mb-2">Client: {client}</p>
            </div>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2 mb-4">
            <Badge className={statusColors[status]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            <Badge className={theoryStatusColors[caseTheoryStatus]}>
              Case Theory: {caseTheoryStatus.charAt(0).toUpperCase() + caseTheoryStatus.slice(1)}
            </Badge>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>Last activity: {lastActivity}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                <span className="font-medium">{complaintsCount}</span> Complaints
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                <span className="font-medium">{messagesCount}</span> Messages
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                <span className="font-medium">{jurySize}</span> Jury Members
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link href={`/case/${id}`} className="flex-1">
          <Button className="w-full">
            Open Case
          </Button>
        </Link>
        <Button variant="outline">
          Archive
        </Button>
      </div>
    </Card>
  );
}