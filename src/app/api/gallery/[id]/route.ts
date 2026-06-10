import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'You must be logged in to delete items.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const userId = (session.user as any).id;

    // Fetch the photo strip to check ownership
    const photoStrip = await prisma.photoStrip.findUnique({
      where: { id }
    });

    if (!photoStrip) {
      return NextResponse.json(
        { error: 'Photo strip not found.' },
        { status: 444 } // using 404
      );
    }

    if (photoStrip.userId !== userId) {
      return NextResponse.json(
        { error: 'You do not have permission to delete this photo strip.' },
        { status: 403 }
      );
    }

    // Delete local file if it was saved locally
    if (photoStrip.imageUrl.startsWith('/uploads/')) {
      const localPath = path.join(process.cwd(), 'public', photoStrip.imageUrl);
      try {
        if (fs.existsSync(localPath)) {
          fs.unlinkSync(localPath);
          console.log('Deleted local file:', localPath);
        }
      } catch (fileErr) {
        console.error('Failed to delete physical file:', fileErr);
        // Continue database deletion anyway
      }
    }

    // Delete database record
    await prisma.photoStrip.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Photo strip deleted successfully.' });
  } catch (error: any) {
    console.error('Gallery Delete API Error:', error);
    return NextResponse.json(
      { error: 'Failed to delete photo strip.' },
      { status: 500 }
    );
  }
}
