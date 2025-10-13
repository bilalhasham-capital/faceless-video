"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Target, List, Eye } from 'lucide-react';

interface Idea {
  title: string;
  angle: string;
  outline_bullets: string[];
  visual_cues: string[];
}

interface ResearchData {
  generated_at: string;
  ideas: Idea[];
}

export function ResearchDisplay({ data }: { data: ResearchData | null }) {
  if (!data || !data.ideas) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <Lightbulb className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No research data yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="h-5 w-5 text-yellow-500" />
        <h3 className="text-lg font-semibold">Research Results</h3>
        <Badge variant="secondary">{data.ideas.length} ideas generated</Badge>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        {data.ideas.map((idea, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-start gap-2">
                <span className="text-sm font-mono text-gray-500">#{index + 1}</span>
                {idea.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <Target className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Angle:</p>
                  <p className="text-sm text-gray-600">{idea.angle}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <List className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Outline:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {idea.outline_bullets.map((bullet, i) => (
                      <li key={i} className="flex items-start gap-1">
                        <span className="text-gray-400">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <Eye className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Visual Cues:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {idea.visual_cues.map((cue, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {cue}
                      </Badge>
                    ))}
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


