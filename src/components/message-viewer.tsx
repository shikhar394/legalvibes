"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  X,
  Download,
  Mail,
  MessageSquare,
  User,
  FileText,
  Copy,
  Maximize2,
  Clock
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

interface MessageViewerProps {
  message: MessageItem;
  onClose: () => void;
}

export function MessageViewer({ message, onClose }: MessageViewerProps) {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    // Fetch the actual message content
    const fetchContent = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/messages/${message.type === 'email' ? 'emails' : 'text_messages'}/${message.filename}`);
        if (response.ok) {
          const text = await response.text();
          setContent(text);
        } else {
          setContent("Error loading message content.");
        }
      } catch {
        setContent("Error loading message content.");
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [message]);

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = message.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };



  const parseEmailContent = (text: string) => {
    // Parse email structure for better display
    const lines = text.split('\n');
    const emailBlocks = [];
    let currentBlock: { headers: Record<string, string>; body: string } = { headers: {}, body: '' };
    let isBody = false;

    for (const line of lines) {
      if (line.startsWith('Sent:') || line.startsWith('From:') || line.startsWith('To:') || line.startsWith('Subject:') || line.startsWith('Response:')) {
        if (isBody && currentBlock.body.trim()) {
          emailBlocks.push({ ...currentBlock });
          currentBlock = { headers: {}, body: '' };
          isBody = false;
        }
        
        const [key, ...valueParts] = line.split(':');
        currentBlock.headers[key.trim()] = valueParts.join(':').trim();
      } else if (line.trim() === '') {
        if (!isBody && Object.keys(currentBlock.headers).length > 0) {
          isBody = true;
        }
        if (isBody) {
          currentBlock.body += '\n';
        }
      } else if (isBody) {
        currentBlock.body += line + '\n';
      }
    }

    if (Object.keys(currentBlock.headers).length > 0 || currentBlock.body.trim()) {
      emailBlocks.push(currentBlock);
    }

    return emailBlocks;
  };

  const renderEmailContent = () => {
    const emailBlocks = parseEmailContent(content);
    
    return (
      <div className="space-y-6">
        {emailBlocks.map((block, index) => (
          <Card key={index} className="p-4">
            {/* Email Headers */}
            <div className="space-y-2 mb-4">
              {block.headers.Sent && (
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Sent:</span>
                  <span className="text-gray-600">{block.headers.Sent}</span>
                </div>
              )}
              {block.headers.Response && (
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Response:</span>
                  <span className="text-gray-600">{block.headers.Response}</span>
                </div>
              )}
              {block.headers.From && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">From:</span>
                  <span className="text-gray-600">{block.headers.From}</span>
                </div>
              )}
              {block.headers.To && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">To:</span>
                  <span className="text-gray-600">{block.headers.To}</span>
                </div>
              )}
              {block.headers.Subject && (
                <div className="flex items-start gap-2 text-sm">
                  <FileText className="w-4 h-4 text-gray-500 mt-0.5" />
                  <span className="font-medium text-gray-700">Subject:</span>
                  <span className="text-gray-900 font-medium">{block.headers.Subject}</span>
                </div>
              )}
            </div>
            
            {block.body.trim() && (
              <>
                <Separator className="my-4" />
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                    {block.body.trim()}
                  </div>
                </div>
              </>
            )}
          </Card>
        ))}
      </div>
    );
  };

  const renderTextContent = () => {
    return (
      <Card className="p-4">
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
            {content}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className={`bg-white border-l border-gray-200 flex flex-col ${
      isFullscreen ? 'fixed inset-0 z-50' : 'w-1/2'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {message.type === 'email' ? (
            <Mail className="w-5 h-5 text-blue-600 flex-shrink-0" />
          ) : (
            <MessageSquare className="w-5 h-5 text-green-600 flex-shrink-0" />
          )}
          <div className="min-w-0">
            <h3 className="font-medium text-gray-900 truncate">
              {message.subject || message.filename}
            </h3>
            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
              <span>{formatDate(message.date)}</span>
              <span>{message.size}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {message.type === 'email' ? 'Email' : 'Text'}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-8 w-8 p-0"
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            className="h-8 w-8 p-0"
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-8 w-8 p-0"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Message Content */}
      <div className="flex-1 p-4 bg-gray-50 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            {message.type === 'email' ? renderEmailContent() : renderTextContent()}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>Viewing: {message.filename}</span>
          {message.from && (
            <span>From: {message.from.split('(')[0].trim()}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </Button>
        </div>
      </div>
    </div>
  );
}