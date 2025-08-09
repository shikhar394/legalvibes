"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Mail, 
  MessageSquare,
  Calendar,
  FileIcon,
  ChevronDown,
  ChevronRight,
  User,

} from "lucide-react";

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

interface MessageListProps {
  onMessageSelect: (message: MessageItem) => void;
  selectedMessage: MessageItem | null;
}

export function MessageList({ onMessageSelect, selectedMessage }: MessageListProps) {
  const [emails, setEmails] = useState<MessageItem[]>([]);
  const [textMessages, setTextMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({
    emails: true,
    textMessages: true
  });

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        
        // Fetch email files - attempt to load files by trying common patterns
        const emailFiles = [];
        
        // Try to discover email files by attempting to fetch them
        for (let i = 1; i <= 20; i++) {
          const filename = `email${i}.txt`;
          try {
            const response = await fetch(`/messages/emails/${filename}`, { method: 'HEAD' });
            if (response.ok) {
              emailFiles.push(filename);
            }
          } catch {
            // File doesn't exist, continue
            break;
          }
        }
        
        // If no files found via discovery, fall back to known files
        if (emailFiles.length === 0) {
          emailFiles.push('email1.txt', 'email2.txt', 'email3.txt', 'email4.txt', 'email5.txt', 'email6.txt', 'email7.txt');
        }
        
        const emailPromises = emailFiles.map(async (filename) => {
          try {
            const response = await fetch(`/messages/emails/${filename}`);
            if (response.ok) {
              const content = await response.text();
              const size = new Blob([content]).size;
              const sizeFormatted = size > 1024 ? `${(size / 1024).toFixed(1)} KB` : `${size} B`;
              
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
                  // Extract just the date part (before the time)
                  const dateMatch = sentDate.match(/(\w+ \d+, \d+)/);
                  if (dateMatch) {
                    date = new Date(dateMatch[1]).toISOString().split('T')[0];
                  }
                } else if (line.trim() && !line.includes(':') && line.length > 20 && !preview) {
                  // Find the first substantial content line for preview
                  preview = line.trim().substring(0, 100) + (line.length > 100 ? '...' : '');
                }
              }
              
              return {
                id: filename.replace('.txt', ''),
                filename,
                type: 'email' as const,
                subject: subject || filename,
                from,
                to,
                date: date || '2024-01-01',
                size: sizeFormatted,
                preview: preview || 'Email content preview not available.'
              };
            }
          } catch (error) {
            console.error(`Error fetching ${filename}:`, error);
          }
          return null;
        });
        
        const emailResults = await Promise.all(emailPromises);
        const validEmails = emailResults.filter(email => email !== null) as MessageItem[];
        
        // Sort emails by date (newest first)
        validEmails.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        // Fetch text message files
        const textMessageFilenames: string[] = [];
        
        // Try common text message naming patterns first (since we know these exist)
        const commonTextPatterns = ['text1.txt', 'text2.txt', 'text3.txt', 'text4.txt', 'text5.txt', 'text6.txt', 'text7.txt', 'text8.txt', 'text9.txt', 'text10.txt'];
        for (const pattern of commonTextPatterns) {
          try {
            console.log(`Trying to fetch: /messages/text_messages/${pattern}`);
            const response = await fetch(`/messages/text_messages/${pattern}`, { method: 'HEAD' });
            console.log(`Response for ${pattern}:`, response.status, response.ok);
            if (response.ok && !textMessageFilenames.includes(pattern)) {
              textMessageFilenames.push(pattern);
              console.log(`Found text message file: ${pattern}`);
            }
          } catch (error) {
            console.error(`Error checking ${pattern}:`, error);
          }
        }
        
        // Also try to discover numbered message files
        for (let i = 1; i <= 20; i++) {
          const filename = `text${i}.txt`;
          try {
            const response = await fetch(`/messages/text_messages/${filename}`, { method: 'HEAD' });
            if (response.ok && !textMessageFilenames.includes(filename)) {
              textMessageFilenames.push(filename);
            }
          } catch {
            // File doesn't exist, continue
          }
        }
        
        console.log('Found text message files:', textMessageFilenames);
        
        const textMessagePromises = textMessageFilenames.map(async (filename) => {
          try {
            const response = await fetch(`/messages/text_messages/${filename}`);
            if (response.ok) {
              const content = await response.text();
              const size = new Blob([content]).size;
              const sizeFormatted = size > 1024 ? `${(size / 1024).toFixed(1)} KB` : `${size} B`;
              
              // For text messages, extract basic info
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
                type: 'text_message' as const,
                date: date || '2024-01-01',
                size: sizeFormatted,
                preview: preview || 'Text message content preview not available.'
              };
            }
          } catch (error) {
            console.error(`Error fetching text message ${filename}:`, error);
          }
          return null;
        });
        
        const textMessageResults = await Promise.all(textMessagePromises);
        const textMessageFiles = textMessageResults.filter(msg => msg !== null) as MessageItem[];
        
        setEmails(validEmails);
        setTextMessages(textMessageFiles);
      } catch (error) {
        console.error('Error fetching messages:', error);
        setEmails([]);
        setTextMessages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const toggleSection = (section: 'emails' | 'textMessages') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const renderMessageCard = (message: MessageItem) => (
    <Card 
      key={message.id}
      className={`p-4 cursor-pointer transition-all hover:shadow-md ${
        selectedMessage?.id === message.id
          ? 'ring-2 ring-blue-500 bg-blue-50' 
          : 'hover:bg-gray-50'
      }`}
      onClick={() => onMessageSelect(message)}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          {message.type === 'email' ? (
            <Mail className="w-5 h-5 text-blue-600" />
          ) : (
            <MessageSquare className="w-5 h-5 text-green-600" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 truncate">
                {message.subject || message.filename}
              </h3>
              {message.from && (
                <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                  <User className="w-3 h-3" />
                  <span className="truncate">{message.from}</span>
                </div>
              )}
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {message.preview}
              </p>
            </div>
            
            <div className="flex flex-col items-end gap-1 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(message.date)}
              </div>
              <div className="flex items-center gap-1">
                <FileIcon className="w-3 h-3" />
                {message.size}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Customer Messages</h2>
        <p className="text-sm text-gray-600">
          {emails.length + textMessages.length} message{emails.length + textMessages.length !== 1 ? 's' : ''} available
        </p>
      </div>

      <div className="space-y-6">
        {/* Emails Section */}
        <div>
          <div 
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-md transition-colors"
            onClick={() => toggleSection('emails')}
          >
            {expandedSections.emails ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
            <Mail className="w-5 h-5 text-blue-600" />
            <h3 className="font-medium text-gray-900">Emails</h3>
            <Badge variant="secondary" className="text-xs">
              {emails.length}
            </Badge>
          </div>
          
          {expandedSections.emails && (
            <div className="ml-6 mt-3 space-y-3">
              {emails.length > 0 ? (
                emails.map(renderMessageCard)
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Mail className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>No emails found</p>
                </div>
              )}
            </div>
          )}
        </div>

        <Separator />

        {/* Text Messages Section */}
        <div>
          <div 
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-md transition-colors"
            onClick={() => toggleSection('textMessages')}
          >
            {expandedSections.textMessages ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
            <MessageSquare className="w-5 h-5 text-green-600" />
            <h3 className="font-medium text-gray-900">Text Messages</h3>
            <Badge variant="secondary" className="text-xs">
              {textMessages.length}
            </Badge>
          </div>
          
          {expandedSections.textMessages && (
            <div className="ml-6 mt-3 space-y-3">
              {textMessages.length > 0 ? (
                textMessages.map(renderMessageCard)
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>No text messages found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}