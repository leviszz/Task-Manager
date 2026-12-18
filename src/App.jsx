import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Foot from './Foot'

/* =========================
   ICONS
========================= */

function CheckIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>
  )
}

function TrashIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
    </svg>
  )
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500">
        <CheckIcon className="h-5 w-5 text-white" />
      </div>
      <span className="text-lg font-semibold text-white">Task Manager</span>
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])

  // auth
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')

  // task form
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  /* =========================
     BACKEND
  ========================= */

  async function fetchTasks(currentUser) {
    if (!currentUser) return

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return
    setTasks(data)
  }

  async function handleAuth(e) {
    e.preventDefault()
    setAuthLoading(true)
    setAuthError('')
    setAuthMessage('')

    if (isSignup) {
      // SIGN UP
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      setAuthLoading(false)

      if (error) {
        setAuthError(error.message)
        return
      }

      setAuthMessage('Account created! Check your email to confirm it.')
      setIsSignup(false)
      setEmail('')
      setPassword('')
    } else {
      // SIGN IN
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      setAuthLoading(false)

      if (error) {
        setAuthError(error.message)
        return
      }

      setEmail('')
      setPassword('')
    }
  }

  async function handleCreateTask(e) {
    e.preventDefault()
    if (!title.trim() || !user) return

    const { error } = await supabase.from('tasks').insert([
      {
        title,
        description,
        user_id: user.id,
      },
    ])

    if (error) return

    setTitle('')
    setDescription('')
    fetchTasks(user)
  }

  async function handleToggleTask(taskId, currentStatus) {
    if (!user) return

    await supabase
      .from('tasks')
      .update({ completed: !currentStatus })
      .eq('id', taskId)
      .eq('user_id', user.id)

    fetchTasks(user)
  }

  async function handleDeleteTask(taskId) {
    if (!user) return

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this task?'
    )
    if (!confirmDelete) return

    await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', user.id)

    fetchTasks(user)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setTasks([])
  }

  /* =========================
     AUTH LISTENER
  ========================= */

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        fetchTasks(session.user)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user)
        fetchTasks(session.user)
      } else {
        setUser(null)
        setTasks([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  /* =========================
     UI
  ========================= */

  const completedCount = tasks.filter((task) => task.completed).length
  const progress = tasks.length === 0 ? 0 : (completedCount / tasks.length) * 100

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30'

  // LOGIN / SIGN UP PAGE
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-950">
        <div className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-3 text-center">
            <Logo />
            <p className="text-sm text-slate-400">
              Organize your day. Sign in to manage your tasks.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <h1 className="mb-6 text-xl font-semibold text-white">
              {isSignup ? 'Create an account' : 'Welcome back'}
            </h1>

            <form className="flex flex-col gap-4" onSubmit={handleAuth}>
              <label className="flex flex-col gap-1.5 text-sm text-slate-300">
                Email
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  required
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm text-slate-300">
                Password
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  required
                />
              </label>

              <button
                type="submit"
                disabled={authLoading}
                className="mt-2 rounded-lg bg-indigo-500 px-4 py-2.5 font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {authLoading ? 'Please wait...' : isSignup ? 'Sign up' : 'Sign in'}
              </button>
            </form>

            {authError && (
              <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {authError}
              </p>
            )}

            {authMessage && (
              <p className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
                {authMessage}
              </p>
            )}
          </div>

          <p className="mt-6 text-center text-sm text-slate-400">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => {
                setIsSignup(!isSignup)
                setAuthError('')
                setAuthMessage('')
              }}
              className="font-medium text-indigo-400 transition hover:text-indigo-300"
            >
              {isSignup ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
        </div>
        <Foot/>
      </div>
    )
  }

  // TASKS PAGE
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <Logo />
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-400 sm:block">{user.email}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-white">My tasks</h1>
          <p className="mt-1 text-sm text-slate-400">
            {completedCount} of {tasks.length} completed
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <form
          onSubmit={handleCreateTask}
          className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <input
            type="text"
            placeholder="What do you need to do?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className={`${inputClass} resize-none`}
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="self-end rounded-lg bg-indigo-500 px-4 py-2 font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add task
          </button>
        </form>

        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 px-6 py-12 text-center">
            <p className="font-medium text-slate-300">No tasks yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Add your first task using the form above.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-start gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 transition hover:border-slate-700"
              >
                <button
                  onClick={() => handleToggleTask(task.id, task.completed)}
                  aria-label={task.completed ? 'Mark as not done' : 'Mark as done'}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    task.completed
                      ? 'border-indigo-500 bg-indigo-500'
                      : 'border-slate-600 hover:border-indigo-400'
                  }`}
                >
                  {task.completed && <CheckIcon className="h-3.5 w-3.5 text-white" />}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`font-medium break-words ${
                      task.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </p>
                  {task.description && (
                    <p
                      className={`mt-1 text-sm break-words ${
                        task.completed ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {task.description}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  aria-label="Delete task"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Foot/>
    </div>
  )
}

export default App
