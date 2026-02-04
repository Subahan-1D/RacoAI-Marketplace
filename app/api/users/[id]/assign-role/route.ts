import { NextRequest, NextResponse } from 'next/server';
import { assignBuyerRole, getUserById, verifyToken } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const userId = verifyToken(token);

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const admin = getUserById(userId);
    if (admin?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only admins can assign roles' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { role } = await request.json();

    if (role !== 'buyer' && role !== 'problem-solver') {
      return NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      );
    }

    let user;
    if (role === 'buyer') {
      user = assignBuyerRole(id);
    } else {
      const targetUser = getUserById(id);
      if (targetUser) {
        targetUser.role = 'problem-solver';
        user = targetUser;
      }
    }

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
