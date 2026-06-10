import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'You must be logged in to share photos.' },
        { status: 401 }
      );
    }

    const { photoStripId } = await request.json();

    if (!photoStripId) {
      return NextResponse.json(
        { error: 'Photo strip ID is required.' },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // Verify the photo strip exists and belongs to the user
    const photoStrip = await prisma.photoStrip.findUnique({
      where: { id: photoStripId }
    });

    if (!photoStrip) {
      return NextResponse.json(
        { error: 'Photo strip not found.' },
        { status: 404 }
      );
    }

    if (photoStrip.userId !== userId) {
      return NextResponse.json(
        { error: 'You do not have permission to share this photo strip.' },
        { status: 403 }
      );
    }

    // Check if a share link already exists for this photo strip
    const existingShare = await prisma.shareLink.findFirst({
      where: { photoStripId }
    });

    if (existingShare) {
      return NextResponse.json(existingShare, { status: 200 });
    }

    // Generate unique slug
    let slug = '';
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 5) {
      slug = crypto.randomBytes(6).toString('hex'); // 12-char hex string
      const match = await prisma.shareLink.findUnique({ where: { slug } });
      if (!match) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return NextResponse.json(
        { error: 'Failed to generate a unique share link. Please try again.' },
        { status: 500 }
      );
    }

    // Create the share link (expires in 30 days by default)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const shareLink = await prisma.shareLink.create({
      data: {
        photoStripId,
        slug,
        expiresAt
      }
    });

    return NextResponse.json(shareLink, { status: 201 });
  } catch (error: any) {
    console.error('Share Link API Error:', error);
    return NextResponse.json(
      { error: 'An error occurred while generating the share link.' },
      { status: 500 }
    );
  }
}
