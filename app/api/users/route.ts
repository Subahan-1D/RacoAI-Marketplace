import { NextRequest, NextResponse } from 'next/server';
import { getAllUsers, verifyToken } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token || !verifyToken(token)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const users = getAllUsers();
    
    return NextResponse.json({
      users: users.map(u => ({
        _id: u._id,
        email: u.email,
        name: u.name,
        role: u.role,
        profile: u.profile,
        createdAt: u.createdAt,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
