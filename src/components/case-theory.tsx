"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MessageViewer } from "@/components/message-viewer";
import { PDFViewer } from "@/components/pdf-viewer";
import { 
  ChevronDown,
  ChevronRight,
  Scale,
  Mail,
  MessageSquare,
  FileText,
  Eye,
  AlertCircle,
  Loader2
} from "lucide-react";

interface JuryInstruction {
  id: string;
  instruction: string;
  dateCreated: string;
  order: number;
  related_messages: string[];
  related_texts: string[];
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

interface CaseTheoryProps {
  caseId?: string;
}

export function CaseTheory({ caseId = "case-001" }: CaseTheoryProps) {
  const [instructions, setInstructions] = useState<JuryInstruction[]>([]);
  const [expandedInstructions, setExpandedInstructions] = useState<Set<string>>(new Set());
  const [selectedMessage, setSelectedMessage] = useState<MessageItem | null>(null);
  const [selectedPdf, setSelectedPdf] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadInstructions();
  }, [caseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadInstructions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/jury_instruction/${caseId}_instructions.json`);
      if (response.ok) {
        const jsonData = await response.json();
        setInstructions(jsonData.sort((a: JuryInstruction, b: JuryInstruction) => a.order - b.order));
      } else {
        setInstructions([]);
      }
    } catch (error) {
      console.error('Error loading instructions:', error);
      setInstructions([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleInstruction = (instructionId: string) => {
    const newExpanded = new Set(expandedInstructions);
    if (newExpanded.has(instructionId)) {
      newExpanded.delete(instructionId);
    } else {
      newExpanded.add(instructionId);
    }
    setExpandedInstructions(newExpanded);
  };

  const loadMessageContent = async (filename: string, type: 'email' | 'text_message'): Promise<MessageItem | null> => {
    try {
      const folderPath = type === 'email' ? 'emails' : 'text_messages';
      const response = await fetch(`/messages/${folderPath}/${filename}`);
      
      if (!response.ok) return null;
      
      const content = await response.text();
      const size = new Blob([content]).size;
      const sizeFormatted = size > 1024 ? `${(size / 1024).toFixed(1)} KB` : `${size} B`;
      
      if (type === 'email') {
        // Parse email content to extract metadata
        const lines = content.split('\n');
        let subject = '';
        let from = '';
        let to = '';
        let date = '';
        let preview = '';
        
        for (const line of lines) {
          if (line.startsWith('Subject:')) {
            subject = line.replace('Subject:', '').trim();
          } else if (line.startsWith('From:')) {
            from = line.replace('From:', '').trim();
          } else if (line.startsWith('To:')) {
            to = line.replace('To:', '').trim();
          } else if (line.startsWith('Sent:')) {
            const sentDate = line.replace('Sent:', '').trim();
            const dateMatch = sentDate.match(/(\w+ \d+, \d+)/);
            if (dateMatch) {
              date = new Date(dateMatch[1]).toISOString().split('T')[0];
            }
          } else if (line.trim() && !line.includes(':') && line.length > 20 && !preview) {
            preview = line.trim().substring(0, 100) + (line.length > 100 ? '...' : '');
          }
        }
        
        return {
          id: filename.replace('.txt', ''),
          filename,
          type: 'email',
          subject: subject || filename,
          from,
          to,
          date: date || '2024-01-01',
          size: sizeFormatted,
          preview: preview || 'Email content preview not available.'
        };
      } else {
        // For text messages
        const lines = content.split('\n');
        let preview = '';
        let date = '';
        
        // Try to extract date from first few lines
        for (const line of lines.slice(0, 5)) {
          if (line.match(/\d{4}-\d{2}-\d{2}/) || line.match(/\w+ \d+, \d+/)) {
            const dateMatch = line.match(/(\d{4}-\d{2}-\d{2})|(\w+ \d+, \d+)/);
            if (dateMatch) {
              date = new Date(dateMatch[0]).toISOString().split('T')[0];
              break;
            }
          }
        }
        
        // Get preview from content
        const contentLines = lines.filter(line => line.trim() && !line.includes('Date:') && !line.includes('Time:'));
        if (contentLines.length > 0) {
          preview = contentLines[0].trim().substring(0, 100) + (contentLines[0].length > 100 ? '...' : '');
        }
        
        return {
          id: filename.replace('.txt', ''),
          filename,
          type: 'text_message',
          date: date || '2024-01-01',
          size: sizeFormatted,
          preview: preview || 'Text message content preview not available.'
        };
      }
    } catch (error) {
      console.error(`Error loading message ${filename}:`, error);
      return null;
    }
  };

  const handleMessageClick = async (filename: string, type: 'email' | 'text_message') => {
    setLoadingMessages(prev => new Set(prev).add(filename));
    
    try {
      const messageData = await loadMessageContent(filename, type);
      if (messageData) {
        setSelectedMessage(messageData);
        setSelectedPdf(null); // Close PDF viewer if open
      }
    } catch (error) {
      console.error('Error loading message:', error);
    } finally {
      setLoadingMessages(prev => {
        const newSet = new Set(prev);
        newSet.delete(filename);
        return newSet;
      });
    }
  };

  const handlePdfClick = (filename: string) => {
    setSelectedPdf(filename);
    setSelectedMessage(null); // Close message viewer if open
  };

  const handleCloseViewer = () => {
    setSelectedMessage(null);
    setSelectedPdf(null);
  };

  const renderEvidenceItem = (filename: string, type: 'email' | 'text_message' | 'pdf') => {
    const isLoading = loadingMessages.has(filename);
    
    return (
      <Card 
        key={filename}
        className="p-3 cursor-pointer hover:shadow-md transition-all hover:bg-gray-50"
        onClick={() => {
          if (type === 'pdf') {
            handlePdfClick(filename);
          } else {
            handleMessageClick(filename, type);
          }
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            ) : type === 'email' ? (
              <Mail className="w-4 h-4 text-blue-600" />
            ) : type === 'text_message' ? (
              <MessageSquare className="w-4 h-4 text-green-600" />
            ) : (
              <FileText className="w-4 h-4 text-red-600" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {filename}
            </p>
            <p className="text-xs text-gray-500">
              {type === 'email' ? 'Email' : type === 'text_message' ? 'Text Message' : 'PDF Document'}
            </p>
          </div>
          
          <div className="flex-shrink-0">
            <Eye className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </Card>
    );
  };

  const hasEvidence = (instruction: JuryInstruction) => {
    return instruction.related_messages.length > 0 || instruction.related_texts.length > 0;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <div className="animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex bg-gray-50">
      {/* Main Content Panel */}
      <div className={`${selectedMessage || selectedPdf ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
        <div className="h-full overflow-auto p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Case Theory</h2>
            <p className="text-sm text-gray-600">
              {instructions.length} jury instruction{instructions.length !== 1 ? 's' : ''} with supporting evidence
            </p>
          </div>

          {instructions.length === 0 ? (
            <Card className="p-8 text-center">
              <Scale className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No case theory available
              </h3>
              <p className="text-gray-500">
                Jury instructions need to be created first in the Jury Information tab.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {instructions.map((instruction) => (
                <Card key={instruction.id} className="overflow-hidden">
                  {/* Instruction Header */}
                  <div 
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleInstruction(instruction.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {expandedInstructions.has(instruction.id) ? (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-500" />
                        )}
                      </div>
                      
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">{instruction.order}</span>
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 leading-relaxed font-medium">
                          {instruction.instruction}
                        </p>
                        
                        <div className="flex items-center gap-4 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {instruction.related_messages.length} Email{instruction.related_messages.length !== 1 ? 's' : ''}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {instruction.related_texts.length} Text{instruction.related_texts.length !== 1 ? 's' : ''}
                          </Badge>
                          {!hasEvidence(instruction) && (
                            <Badge variant="outline" className="text-xs text-amber-600">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              No Evidence
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Evidence Content */}
                  {expandedInstructions.has(instruction.id) && (
                    <div className="px-4 pb-4">
                      <Separator className="mb-4" />
                      
                      {hasEvidence(instruction) ? (
                        <div className="space-y-4">
                          {/* Related Messages */}
                          {instruction.related_messages.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                Related Emails ({instruction.related_messages.length})
                              </h4>
                              <div className="space-y-2">
                                {instruction.related_messages.map((filename) => 
                                  renderEvidenceItem(filename, 'email')
                                )}
                              </div>
                            </div>
                          )}

                          {/* Related Texts */}
                          {instruction.related_texts.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" />
                                Related Text Messages ({instruction.related_texts.length})
                              </h4>
                              <div className="space-y-2">
                                {instruction.related_texts.map((filename) => 
                                  renderEvidenceItem(filename, 'text_message')
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-gray-500">
                          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                          <p className="text-sm">No supporting evidence linked to this instruction</p>
                          <p className="text-xs mt-1">Evidence can be linked in the Jury Information tab</p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Viewer Panel */}
      {selectedMessage && (
        <MessageViewer
          message={selectedMessage}
          onClose={handleCloseViewer}
        />
      )}
      
      {selectedPdf && (
        <PDFViewer
          fileName={selectedPdf}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  );
}