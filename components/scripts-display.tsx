"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Hash, MessageSquare, Tag, Search } from 'lucide-react';

interface ScriptMeta {
  script: string;
  metadata: {
    title: string;
    description: string;
    hashtags: string[];
    pinned_comment: string;
    keywords: string[];
  };
}

export function ScriptsDisplay({ data }: { data: ScriptMeta[] | null }) {
  if (!data || !Array.isArray(data)) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No scripts data yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="h-5 w-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Scripts & Metadata</h3>
        <Badge variant="secondary">{data.length} scripts generated</Badge>
      </div>
      
      <div className="space-y-4">
        {data.map((item, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-start gap-2">
                <span className="text-sm font-mono text-gray-500">#{index + 1}</span>
                {item.metadata?.title || `Script ${index + 1}`}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Script Content */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Script:</span>
                </div>
                <ScrollArea className="max-h-40 rounded-md border bg-gray-50/50 p-3">
                  <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap">
                    {item.script}
                  </pre>
                </ScrollArea>
              </div>

              {/* Metadata */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  YouTube Metadata
                </h4>
                
                <div className="grid gap-3 md:grid-cols-2">
                  {/* Description */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">Description:</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {item.metadata?.description || 'No description generated'}
                    </p>
                  </div>

                  {/* Pinned Comment */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">Pinned Comment:</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {item.metadata?.pinned_comment || 'No pinned comment generated'}
                    </p>
                  </div>
                </div>

                {/* Hashtags */}
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Hashtags:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.metadata?.hashtags && item.metadata.hashtags.length > 0 ? (
                      item.metadata.hashtags.map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500">No hashtags generated</span>
                    )}
                  </div>
                </div>

                {/* Keywords */}
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Search className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Keywords:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.metadata?.keywords && item.metadata.keywords.length > 0 ? (
                      item.metadata.keywords.map((keyword, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {keyword}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500">No keywords generated</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
