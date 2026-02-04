import { NextRequest, NextResponse } from 'next/server';
import { getRequestById, updateRequest, getProjectById, updateProject, verifyToken, getUserById, getRequestsByProject } from '@/lib/db';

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
    const requestData = getRequestById(id);

    if (!requestData) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      );
    }

    const project = getProjectById(requestData.projectId);
    if (!project || project.buyerId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Reject all other requests for this project
    const allRequests = getRequestsByProject(requestData.projectId);
    allRequests.forEach(req => {
      if (req._id !== id && req.status === 'pending') {
        updateRequest(req._id, { status: 'rejected' });
      }
    });

    // Approve this request and update project
    const approved = updateRequest(id, { status: 'accepted' });
    updateProject(requestData.projectId, {
      assignedSolverId: requestData.solverId,
      status: 'assigned',
    });

    return NextResponse.json(approved);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
