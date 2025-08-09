"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { ComplaintFileList } from "@/components/complaint-file-list";
import { PDFViewer } from "@/components/pdf-viewer";
import { MessageList } from "@/components/message-list";
import { MessageViewer } from "@/components/message-viewer";
import { JuryInstructions } from "@/components/jury-instructions";
import { CaseTheory } from "@/components/case-theory";
import {
  Download,
  Plus,
  HelpCircle,
  Grid3X3,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface ContentAreaProps {
  activeTab: string;
}

interface MessageItem {
  id: string;
  filename: string;
  type: "email" | "text_message";
  subject?: string;
  from?: string;
  to?: string;
  date: string;
  size: string;
  preview: string;
}

const tabLabels = {
  "complaint": "Complaint",
  "messages": "Customer Messages", 
  "case-theory": "Case Theory",
  "jury-info": "Jury Information",
};

export function ContentArea({ activeTab }: ContentAreaProps) {
  const currentLabel = tabLabels[activeTab as keyof typeof tabLabels] || "Data";
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<MessageItem | null>(null);

  const handleFileSelect = (fileName: string) => {
    setSelectedFile(fileName);
  };

  const handleCloseViewer = () => {
    setSelectedFile(null);
  };

  const handleMessageSelect = (message: MessageItem) => {
    setSelectedMessage(message);
  };

  const handleCloseMessageViewer = () => {
    setSelectedMessage(null);
  };

  // Render complaint-specific content
  if (activeTab === "complaint") {
    return (
      <div className="h-full flex bg-gray-50">
        {/* File List Panel */}
        <div className={`${selectedFile ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h1 className="text-2xl font-semibold text-gray-900">{currentLabel}</h1>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export to CSV
                  </Button>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add {currentLabel}
                  </Button>
                </div>
              </div>
            </div>

            {/* Complaint File List */}
            <div className="flex-1 overflow-auto">
              <ComplaintFileList 
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
              />
            </div>
          </div>
        </div>

        {/* PDF Viewer Panel */}
        {selectedFile && (
          <PDFViewer
            fileName={selectedFile}
            onClose={handleCloseViewer}
          />
        )}
      </div>
    );
  }

  // Render messages-specific content
  if (activeTab === "messages") {
    return (
      <div className="h-full flex bg-gray-50">
        {/* Message List Panel */}
        <div className={`${selectedMessage ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h1 className="text-2xl font-semibold text-gray-900">{currentLabel}</h1>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Messages
                  </Button>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Message
                  </Button>
                </div>
              </div>
            </div>

            {/* Message List */}
            <div className="flex-1 overflow-auto">
              <MessageList 
                onMessageSelect={handleMessageSelect}
                selectedMessage={selectedMessage}
              />
            </div>
          </div>
        </div>

        {/* Message Viewer Panel */}
        {selectedMessage && (
          <MessageViewer
            message={selectedMessage}
            onClose={handleCloseMessageViewer}
          />
        )}
      </div>
    );
  }

  // Render jury-info specific content
  if (activeTab === "jury-info") {
    return (
      <div className="h-full flex flex-col bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-semibold text-gray-900">{currentLabel}</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Instructions
              </Button>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Instruction
              </Button>
            </div>
          </div>
        </div>

        {/* Jury Instructions */}
        <div className="flex-1 overflow-auto">
          <JuryInstructions caseId="case-001" />
        </div>
      </div>
    );
  }

  // Render case-theory specific content
  if (activeTab === "case-theory") {
    return (
      <div className="h-full flex flex-col bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-semibold text-gray-900">{currentLabel}</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Theory
              </Button>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Evidence
              </Button>
            </div>
          </div>
        </div>

        {/* Case Theory Content */}
        <div className="flex-1 overflow-hidden">
          <CaseTheory caseId="case-001" />
        </div>
      </div>
    );
  }

  // Default content for other tabs
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-semibold text-gray-900">{currentLabel}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export to CSV
            </Button>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add {currentLabel}
            </Button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 p-6">
        <Card className="h-full">
          <div className="h-full flex flex-col">
            {/* Content header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">0 items</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <span>1 – 0 of 0</span>
                </div>
                <div className="flex items-center">
                  <Button variant="ghost" size="sm" disabled>
                    <ChevronsLeft className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" disabled>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" disabled>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" disabled>
                    <ChevronsRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Empty state content */}
            <div className="flex-1 flex flex-col items-center justify-center p-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Build your {currentLabel.toLowerCase()}
              </h3>
              <p className="text-gray-500 text-center max-w-md mb-6">
                Add {currentLabel.toLowerCase()} to see their attributes, events performed, messages received, and more. Use 
                these profiles to personalize your messages.
              </p>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add {currentLabel}
              </Button>
              <div className="mt-6">
                <Button variant="link" size="sm" className="text-blue-600">
                  <HelpCircle className="w-4 h-4 mr-1" />
                  Learn more about {currentLabel}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div>Version 21.5.79+b5d3c387</div>
          <div className="flex items-center gap-1">
            Made with <span className="text-blue-600">💙</span> around the world.
          </div>
        </div>
      </div>
    </div>
  );
}