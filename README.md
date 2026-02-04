# RacoAI Marketplace - Project Workflow System

A comprehensive role-based project marketplace platform where buyers post projects, problem solvers request work, and deliver completed tasks with full workflow management and state tracking.

## System Overview

### Architecture

The system is built with a **Next.js frontend** and **Node.js backend API routes**, connected through RESTful endpoints. The data model uses an in-memory database (production-ready for MongoDB integration).

### Key Components

1. **Authentication System** - JWT-based auth with role-based access control
2. **Project Management** - Buyers create and manage projects
3. **Request System** - Problem solvers request work and submit proposals
4. **Task Management** - Solvers create sub-tasks with deadlines and metadata
5. **Submission Workflow** - Task submission and review with feedback
6. **Admin Panel** - System oversight and role assignment

## Role Hierarchy

### Admin Role
- Assign buyer roles to users
- View all users and projects
- System oversight

### Buyer Role
- Create projects with budget and deadline
- View incoming requests from problem solvers
- Assign one problem solver per project
- Review and accept/reject task submissions
- Provide feedback on rejected work

### Problem Solver Role
- Browse available (open) projects
- Submit proposals with detailed information
- Once assigned:
  - Create multiple tasks/sub-modules
  - Define task details (title, description, deadline)
  - Submit completed work as ZIP files per task
  - Respond to feedback on rejected submissions

## Project Lifecycle

```
1. Admin assigns Buyer role to user
   ↓
2. Buyer creates a project (status: "open")
   ↓
3. Problem Solvers request to work on project
   ↓
4. Buyer selects and assigns one problem solver
   → Project status changes to "assigned"
   → All other requests are rejected
   ↓
5. Problem Solver creates tasks/sub-modules
   ↓
6. Problem Solver submits ZIP files for completed tasks
   → Task status: "in-progress" → "submitted"
   ↓
7. Buyer reviews submissions
   → Accept: Task marked "completed"
   → Reject: Task returns to "in-progress" with feedback
```

## Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type safety
- **Framer Motion** - Smooth animations
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Axios** - API client
- **Sonner** - Toast notifications

### Backend
- **Next.js API Routes** - RESTful endpoints
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **In-memory Database** - (Ready for MongoDB migration)

## API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users` - Get all users (admin only)
- `POST /api/users/[id]/assign-role` - Assign buyer role (admin only)

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create project (buyers only)
- `GET /api/projects/[id]` - Get project details

### Requests
- `GET /api/requests?projectId=[id]` - Get project requests
- `POST /api/requests` - Create request (solvers)
- `POST /api/requests/[id]/approve` - Approve request (buyers only)

### Tasks
- `GET /api/tasks?projectId=[id]` - Get project tasks
- `POST /api/tasks` - Create task (assigned solvers only)
- `PATCH /api/tasks/[id]` - Update task status

### Submissions
- `GET /api/submissions?taskId=[id]` - Get task submissions
- `POST /api/submissions` - Submit work (solvers only)
- `POST /api/submissions/[id]/review` - Review submission (buyers only)

## Project Structure

```
/
├── app/
│   ├── api/                    # Backend API routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── users/             # User management
│   │   ├── projects/          # Project endpoints
│   │   ├── requests/          # Request endpoints
│   │   ├── tasks/             # Task endpoints
│   │   └── submissions/       # Submission endpoints
│   ├── auth/                  # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── admin/                 # Admin dashboard
│   ├── buyer/                 # Buyer interface
│   │   ├── page.tsx
│   │   ├── project/[id]/
│   │   └── project/[id]/submissions/
│   ├── solver/                # Problem solver interface
│   │   ├── page.tsx
│   │   └── project/[id]/
│   ├── dashboard/             # Main dashboard (router)
│   ├── page.tsx              # Landing page
│   └── layout.tsx            # Root layout
├── components/
│   ├── header.tsx            # Navigation header
│   └── ui/                   # shadcn components
├── lib/
│   ├── db.ts                 # Database layer & models
│   ├── auth-context.tsx      # Auth context provider
│   └── api-client.ts         # API client utilities
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Clone and install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open http://localhost:3000

### Demo Credentials

Default admin account:
- **Email:** admin@example.com
- **Password:** admin123

## Key Features Implemented

### ✅ Role-Based Access Control
- Admin panel for user management
- Buyer-only project creation
- Solver-only task management
- Protected routes with role verification

### ✅ Complete Project Lifecycle
- Project creation with metadata (budget, deadline)
- Request system with proposal support
- One-to-one solver assignment
- Automatic rejection of other requests

### ✅ Task Management
- Create multiple tasks per project
- Task status tracking (not-started → in-progress → submitted → completed)
- Deadline management
- Metadata storage (title, description, status)

### ✅ Submission Workflow
- File submission system (ZIP file simulation)
- Multi-submission support per task
- Feedback and review system
- Status transitions (submitted → accepted/rejected)

### ✅ Animated UI/UX
- Framer Motion transitions for state changes
- Smooth page animations
- Loading states and feedback
- Toast notifications for actions

### ✅ Clean API Design
- RESTful endpoints with consistent structure
- Proper status codes and error handling
- Request/response validation
- Role-based authorization on all endpoints

## State Management

The application uses:
- **React Context** for authentication state
- **API calls via Axios** for data fetching
- **Component state** for local UI management
- **localStorage** for session persistence

## Data Flow

1. **User logs in** → JWT token stored in context and localStorage
2. **Token sent with API requests** in Authorization header
3. **Backend validates** token and enforces role-based access
4. **Data displayed** based on user role and permissions
5. **Actions update** server state and trigger UI animations

## Production Migration Notes

### Database
Current: In-memory JavaScript objects
Migration: Replace `/lib/db.ts` functions with MongoDB via Mongoose

### File Storage
Current: URL/path strings
Migration: Integrate Vercel Blob or AWS S3 for actual file uploads

### Authentication
Current: In-memory user storage
Migration: Use Supabase Auth or Auth.js for production

### Environment Variables
```env
JWT_SECRET=your-secret-key
DATABASE_URL=mongodb://...
BLOB_READ_WRITE_TOKEN=...
```

## Animations & Transitions

The UI uses Framer Motion for:
- Page load animations (fade in, slide up)
- List item stagger animations
- Modal transitions
- Status badge changes
- Navigation transitions

All animations are intentional and communicate state changes to users.

## Security Considerations

- ✅ Password hashing with bcryptjs
- ✅ JWT-based stateless authentication
- ✅ Role-based access control on all endpoints
- ✅ Input validation on server side
- ✅ Protected API routes
- ⚠️ Note: In-memory auth should be replaced with production database

## Testing the Workflow

### As Admin:
1. Login with demo credentials
2. Go to Admin Panel
3. Assign "Buyer" role to another user

### As Buyer:
1. Create a new project
2. View incoming requests
3. Approve a request from a solver
4. Review task submissions

### As Problem Solver:
1. Browse available projects
2. Submit a proposal
3. Once assigned, create tasks
4. Submit completed work
5. Respond to feedback

## Future Enhancements

- [ ] Real MongoDB database integration
- [ ] File upload with Vercel Blob
- [ ] Email notifications
- [ ] Payment system integration
- [ ] Messaging/chat between users
- [ ] Rating and review system
- [ ] Escrow payment system
- [ ] Advanced filtering and search
- [ ] Dashboard analytics
- [ ] Automated backup system

## Support

For issues or questions, please refer to the code comments and API documentation above.

---

**Built with Next.js 16, Framer Motion, and TypeScript**
