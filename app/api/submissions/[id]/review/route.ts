import { NextRequest, NextResponse } from 'next/server';
import { getSubmissionById, updateSubmission, getTaskById, updateTask, getProjectById, verifyToken, getUserById } from '@/lib/db';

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

    const { id } = await params;
    const submission = getSubmissionById(id);

    if (!submission) {
      return NextResponse.json(
        { error: 'Submission not found' },
        { status: 404 }
      );
    }

    const task = getTaskById(submission.taskId);
    const project = getProjectById(task?.projectId || '');

    if (!project || project.buyerId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const { status, feedback } = await request.json();

    if (status !== 'accepted' && status !== 'rejected') {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const updated = updateSubmission(id, { status, feedback });
    
    if (status === 'accepted' && task) {
      updateTask(task._id, { status: 'completed' });
    } else if (status === 'rejected' && task) {
      updateTask(task._id, { status: 'in-progress' });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
