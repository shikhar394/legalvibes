"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Home, Settings, User, ArrowLeft } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import Link from "next/link";

interface TopNavProps {
  showBackButton?: boolean;
  backButtonLabel?: string;
  backButtonHref?: string;
  showSidebarToggle?: boolean;
}

export function TopNav({ 
  showBackButton = false, 
  backButtonLabel = "Back", 
  backButtonHref = "/",
  showSidebarToggle = false
}: TopNavProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          {/* Sidebar Toggle */}
          {showSidebarToggle && <SidebarTrigger />}
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-sm"></div>
            </div>
            <span className="font-semibold text-gray-900">LegalFrame</span>
            <Badge variant="secondary" className="text-xs">
              Test Delivery Mode
            </Badge>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-4">
            {showBackButton && (
              <Link href={backButtonHref}>
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  {backButtonLabel}
                </Button>
              </Link>
            )}
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <Home className="w-4 h-4" />
                Home
              </Button>
            </Link>
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button variant="ghost" size="sm">
            <User className="w-4 h-4 mr-2" />
            Profile
          </Button>
        </div>
      </div>
    </div>
  );
}