"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Download, 
  Eye,
  Calendar,
  FileIcon
} from "lucide-react";

interface ComplaintFile {
  name: string;
  size: string;
  dateModified: string;
  type: string;
}

interface ComplaintFileListProps {
  onFileSelect: (fileName: string) => void;
  selectedFile: string | null;
}

export function ComplaintFileList({ onFileSelect, selectedFile }: ComplaintFileListProps) {
  const [files, setFiles] = useState<ComplaintFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaintFiles = async () => {
      try {
        setLoading(true);
        
        const complaintFiles = [];
        
        // Try to discover complaint files by attempting to fetch them
        const commonPdfPatterns = [
          'Fontana-Cross-Complaint.pdf',
          'Initial-Complaint-Draft.pdf', 
          'Amended-Complaint.pdf',
          'complaint.pdf',
          'complaint1.pdf',
          'complaint2.pdf',
          'complaint3.pdf'
        ];
        
        for (const filename of commonPdfPatterns) {
          try {
            const response = await fetch(`/complaints/${filename}`, { method: 'HEAD' });
            if (response.ok) {
              // Get file size from headers if available
              const contentLength = response.headers.get('content-length');
              let size = 'Unknown size';
              
              if (contentLength) {
                const sizeInBytes = parseInt(contentLength);
                if (sizeInBytes > 1024 * 1024) {
                  size = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
                } else if (sizeInBytes > 1024) {
                  size = `${(sizeInBytes / 1024).toFixed(0)} KB`;
                } else {
                  size = `${sizeInBytes} B`;
                }
              }
              
              // Extract date from last modified header or use current date
              const lastModified = response.headers.get('last-modified');
              let dateModified = new Date().toISOString().split('T')[0];
              
              if (lastModified) {
                dateModified = new Date(lastModified).toISOString().split('T')[0];
              }
              
              complaintFiles.push({
                name: filename,
                size,
                dateModified,
                type: 'pdf'
              });
            }
          } catch {
            // File doesn't exist, continue
            console.log(`File ${filename} not found`);
          }
        }
        
        // Sort by date modified (newest first)
        complaintFiles.sort((a, b) => new Date(b.dateModified).getTime() - new Date(a.dateModified).getTime());
        
        setFiles(complaintFiles);
      } catch (error) {
        console.error('Error fetching complaint files:', error);
        setFiles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaintFiles();
  }, []);

  const formatFileSize = (size: string) => size;
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Complaint Documents</h2>
        <p className="text-sm text-gray-600">
          {files.length} document{files.length !== 1 ? 's' : ''} available
        </p>
      </div>

      <div className="space-y-3">
        {files.map((file) => (
          <Card 
            key={file.name}
            className={`p-4 cursor-pointer transition-all hover:shadow-md ${
              selectedFile === file.name 
                ? 'ring-2 ring-blue-500 bg-blue-50' 
                : 'hover:bg-gray-50'
            }`}
            onClick={() => onFileSelect(file.name)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex-shrink-0">
                  <FileText className="w-8 h-8 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {file.name}
                  </h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <FileIcon className="w-3 h-3" />
                      {formatFileSize(file.size)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(file.dateModified)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <Badge variant="secondary" className="text-xs">
                  PDF
                </Badge>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFileSelect(file.name);
                    }}
                    className="h-8 w-8 p-0"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle download
                      const link = document.createElement('a');
                      link.href = `/complaints/${file.name}`;
                      link.download = file.name;
                      link.click();
                    }}
                    className="h-8 w-8 p-0"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {files.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No complaint documents found
          </h3>
          <p className="text-gray-500">
            Upload complaint documents to get started.
          </p>
        </div>
      )}
    </div>
  );
}