# ✅ Task Manager

A full-stack task management app with user authentication. Each user can create, view, complete and delete **only their own tasks**, with access rules enforced by the database itself.

**🔗 Live demo:** [task-manager-phi-sandy.vercel.app](https://task-manager-phi-sandy.vercel.app/)

> **Try it without signing up:** use the demo account below.
>
> Email: `demo.taskmanager@demo.com`  
> Password: `demotaskmanager123`

![Tasks page](docs/tasks.png)

## Features

- Sign up and sign in with email and password
- Create tasks with an optional description
- Mark tasks as done or not done
- Delete tasks
- Progress bar showing how many tasks are completed
- Per-user data protection with PostgreSQL Row Level Security
- Responsive dark interface that works on desktop and mobile

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript, Tailwind CSS |
| Backend | Supabase (Auth + PostgreSQL) |
| Security | Row Level Security (RLS) policies for `SELECT`, `INSERT`, `UPDATE` and `DELETE` |
| Deploy | Vercel |

## Security

The app uses **Row Level Security** in PostgreSQL, so each user can only:

- see their own tasks
- create tasks for themselves
- update their own tasks
- delete their own tasks

Even if someone tampers with the requests sent from the browser, the database rejects any access to another user's data.

## Screenshots

| Sign in | Tasks |
|---|---|
| ![Sign in page](docs/login.png) | ![Tasks page](docs/tasks.png) |

## Running locally

Requirements: **Node.js 20+** and a free [Supabase](https://supabase.com) project with a `tasks` table and RLS enabled.

```bash
git clone https://github.com/leviszz/task-manager.git
cd task-manager
npm install
```

Create a `.env` file in the project root, based on `.env.example`:

```
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Then start the development server:

```bash
npm run dev
```

## Author

Built by **Leví Dias** · [Portfolio](https://portfolio-levi-dias.vercel.app) · [GitHub](https://github.com/leviszz)
