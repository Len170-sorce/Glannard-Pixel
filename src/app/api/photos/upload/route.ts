import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { uploadPhoto } from '@/lib/cloudinary';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'You must be logged in to save photo strips.' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    if (!userId) {
      return NextResponse.json(
        { error: 'Invalid user session structure.' },
        { status: 401 }
      );
    }

    const { base64Image, frameId } = await request.json();

    if (!base64Image) {
      return NextResponse.json(
        { error: 'Photo data is required.' },
        { status: 400 }
      );
    }

    if (!frameId) {
      return NextResponse.json(
        { error: 'Frame ID is required.' },
        { status: 400 }
      );
    }

    // Verify frame exists
    const frame = await prisma.frame.findUnique({
      where: { id: frameId }
    });

    if (!frame) {
      return NextResponse.json(
        { error: 'Invalid frame template ID.' },
        { status: 400 }
      );
    }

    // Upload photo strip (Cloudinary or Local disk fallback)
    console.log('Uploading photo strip for user:', userId);
    const imageUrl = await uploadPhoto(base64Image);

    // Create PhotoStrip record in the database
    const photoStrip = await prisma.photoStrip.create({
      data: {
        userId,
        frameId,
        imageUrl,
        thumbnailUrl: imageUrl // We can use the same image URL as thumbnail
      },
      include: {
        frame: true
      }
    });

    return NextResponse.json(photoStrip, { status: 201 });
  } catch (error: any) {
    console.error('Photo Upload API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process and save the photo strip.' },
      { status: 500 }
    );
  }
}
