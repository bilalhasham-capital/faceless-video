"use client";
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { FileJson, Eye } from 'lucide-react';

interface ViewToggleProps {
  isJsonView: boolean;
  onToggle: (isJson: boolean) => void;
  className?: string;
}

export function ViewToggle({ isJsonView, onToggle, className = "" }: ViewToggleProps) {
  return (
    <div className={`flex items-center gap-1 p-1 bg-gray-100 rounded-lg ${className}`}>
      <Button
        variant={!isJsonView ? "default" : "ghost"}
        size="sm"
        onClick={() => onToggle(false)}
        className="h-8 px-3"
      >
        <Eye className="h-4 w-4 mr-1" />
        Readable
      </Button>
      <Button
        variant={isJsonView ? "default" : "ghost"}
        size="sm"
        onClick={() => onToggle(true)}
        className="h-8 px-3"
      >
        <FileJson className="h-4 w-4 mr-1" />
        JSON
      </Button>
    </div>
  );
}


