import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const frames = await prisma.frame.findMany();
    return NextResponse.json(frames);
  } catch (error: any) {
    console.error('Fetch Frames API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch frame templates.' },
      { status: 500 }
    );
  }
}
