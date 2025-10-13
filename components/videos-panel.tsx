import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { Download } from 'lucide-react';
import type { VideoFile } from '@/lib/types';

export function VideosPanel({ jobId, items }: { jobId: string; items: VideoFile[] | undefined }) {
    return (
        <Card>
            <CardContent className="space-y-3 p-4">
                {!items || items.length === 0 ? (
                    <div className="flex items-center justify-center py-10 text-sm text-gray-500">
                        No videos yet.
                    </div>
                ) : (
                    <ul className="space-y-2">
                        {items.map((v, i) => (
                            <li key={i} className="flex items-center justify-between rounded border px-3 py-2">
                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate text-sm font-medium">{v.title || `Video ${i + 1}`}</span>
                                    <span className="truncate text-xs text-gray-500">{v.file.split('/').pop()}</span>
                                </div>
                                <a href={`/api/download?jobId=${encodeURIComponent(jobId)}&file=${encodeURIComponent(v.file)}`}>
                                    <Button size="sm" variant="secondary"><Download className="mr-1 h-4 w-4" />Download</Button>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
