import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { stat, readFile } from 'fs/promises';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
	const id = req.nextUrl.searchParams.get('jobId');
	const file = req.nextUrl.searchParams.get('file');
	if (!id || !file) return NextResponse.json({ error: 'Missing jobId or file' }, { status: 400 });

	const outputsDir = path.join(process.cwd(), 'outputs');
	const abs = path.resolve(outputsDir, path.basename(file));
	if (!abs.startsWith(outputsDir)) return NextResponse.json({ error: 'Invalid path' }, { status: 400 });

	try {
		const st = await stat(abs);
		if (!st.isFile()) return NextResponse.json({ error: 'Not a file' }, { status: 400 });
		const buf = await readFile(abs);
		return new NextResponse(buf, {
			headers: new Headers({
				'Content-Type': 'video/mp4',
				'Content-Disposition': `attachment; filename="${path.basename(abs)}"`,
			}),
		});
	} catch (e) {
		return NextResponse.json({ error: 'Not found' }, { status: 404 });
	}
}


