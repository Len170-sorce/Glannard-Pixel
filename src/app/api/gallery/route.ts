import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'You must be logged in to view your gallery.' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '12', 10);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    
    const skip = (page - 1) * limit;

    // Build query filters
    const whereClause: any = {
      userId,
    };

    if (category && category !== 'All') {
      whereClause.frame = {
        category: category
      };
    }

    if (search) {
      whereClause.OR = [
        {
          frame: {
            name: {
              contains: search
            }
          }
        },
        {
          frame: {
            category: {
              contains: search
            }
          }
        }
      ];
    }

    // Run parallel count and query
    const [total, photoStrips] = await Promise.all([
      prisma.photoStrip.count({ where: whereClause }),
      prisma.photoStrip.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit,
        include: {
          frame: true
        }
      })
    ]);

    return NextResponse.json({
      photoStrips,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error('Gallery Fetch API Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve photo strips.' },
      { status: 500 }
    );
  }
}
