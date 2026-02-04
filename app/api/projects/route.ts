import { NextRequest, NextResponse } from 'next/server';
import { createProject, getAllProjects, verifyToken, getUserById } from '@/lib/db';

export async function GET() {
  try {
    const projects = getAllProjects();
    
    return NextResponse.json({
      projects: projects.map(p => ({
        ...p,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const user = getUserById(userId);
    if (user?.role !== 'buyer') {
      return NextResponse.json(
        { error: 'Only buyers can create projects' },
        { status: 403 }
      );
    }

    const { title, description, budget, deadline } = await request.json();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    const project = createProject(title, description, userId, budget, deadline);

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
