import { useEffect, useMemo, useState } from "react";
import {
  createProject,
  createTask,
  getDashboard,
  getProfile,
  getProjects,
  getTasks,
  getTeam,
  login,
  register,
  updateTaskStatus
} from "./services/api";

const STATUSES = [
  { value: "TODO", label: "To do" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "REVIEW", label: "Review" },
  { value: "DONE", label: "Done" }
];

const PRIORITIES = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" }
];

const initialAuthForm = {
  fullName: "",
  email: "admin@taskmanager.dev",
  password: "password123",
  role: "MEMBER"
};

const initialProjectForm = {
  name: "",
  description: "",
  dueDate: "",
  memberIds: []
};

const initialTaskForm = {
  projectId: "",
  title: "",
  description: "",
  assignedToId: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: ""
};

function formatDate(value) {
  if (!value) {
    return "No date";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function statusLabel(value) {
  return STATUSES.find((status) => status.value === value)?.label || value;
}

function priorityLabel(value) {
  return PRIORITIES.find((priority) => priority.value === value)?.label || value;
}

function isAdmin(user) {
  return user?.role === "ADMIN";
}

function AuthPanel({ mode, form, loading, error, onChange, onSubmit, onSwitch }) {
  return (
    <main className="auth-shell">
      <section className="auth-layout">
        <div className="auth-copy">
          <p className="eyebrow">Team Task Manager</p>
          <h1>Run projects, owners, due dates, and delivery status from one workspace.</h1>
          <div className="demo-grid">
            <div>
              <span>Admin demo</span>
              <strong>admin@taskmanager.dev</strong>
            </div>
            <div>
              <span>Member demo</span>
              <strong>maya@taskmanager.dev</strong>
            </div>
            <div>
              <span>Password</span>
              <strong>password123</strong>
            </div>
          </div>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          <p className="eyebrow eyebrow-soft">{mode === "login" ? "Login" : "Signup"}</p>
          <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>

          {mode === "register" ? (
            <>
              <label>
                Full name
                <input name="fullName" value={form.fullName} onChange={onChange} required />
              </label>
              <label>
                Role
                <select name="role" value={form.role} onChange={onChange}>
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </label>
            </>
          ) : null}

          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={onChange} required />
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={onChange} required />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? "Working..." : mode === "login" ? "Enter workspace" : "Create account"}
          </button>
          <button className="button button-secondary" type="button" onClick={onSwitch}>
            {mode === "login" ? "Create a new account" : "Use an existing account"}
          </button>
        </form>
      </section>
    </main>
  );
}

function StatCard({ label, value, helper, tone }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{helper}</small>
    </article>
  );
}

function Dashboard({ dashboard }) {
  const summary = dashboard?.summary;

  if (!summary) {
    return null;
  }

  return (
    <section className="panel dashboard-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>Delivery health</h2>
        </div>
        <div className="completion-ring">
          <strong>{summary.completionRate}%</strong>
          <span>complete</span>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Projects" value={summary.totalProjects} helper="Visible workspaces" tone="blue" />
        <StatCard label="Tasks" value={summary.totalTasks} helper={`${summary.assignedToMe} assigned to you`} tone="green" />
        <StatCard label="Overdue" value={summary.overdueTasks} helper="Open past due" tone="red" />
        <StatCard label="Due soon" value={summary.dueSoonTasks} helper="Next 7 days" tone="amber" />
      </div>

      <div className="status-strip">
        <span>To do: {summary.todoTasks}</span>
        <span>In progress: {summary.inProgressTasks}</span>
        <span>Review: {summary.reviewTasks}</span>
        <span>Done: {summary.completedTasks}</span>
      </div>

      <div className="insight-list">
        {dashboard.insights.map((insight) => (
          <p key={insight}>{insight}</p>
        ))}
      </div>
    </section>
  );
}

function ProjectForm({ form, team, submitting, onChange, onMemberToggle, onSubmit }) {
  return (
    <form className="panel form-panel" onSubmit={onSubmit}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>New project</h2>
        </div>
      </div>

      <label>
        Project name
        <input name="name" value={form.name} onChange={onChange} required maxLength={140} />
      </label>
      <label>
        Due date
        <input name="dueDate" type="date" value={form.dueDate} onChange={onChange} />
      </label>
      <label className="wide-field">
        Description
        <textarea name="description" value={form.description} onChange={onChange} rows="3" maxLength={1200} />
      </label>

      <div className="checkbox-group wide-field">
        <span>Team members</span>
        <div className="checkbox-list">
          {team.map((member) => (
            <label className="check-row" key={member.id}>
              <input
                type="checkbox"
                checked={form.memberIds.includes(member.id)}
                onChange={() => onMemberToggle(member.id)}
              />
              <span>{member.fullName}</span>
              <small>{member.role}</small>
            </label>
          ))}
        </div>
      </div>

      <button className="button button-primary wide-field" type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}

function TaskForm({ form, projects, assignableUsers, submitting, onChange, onSubmit }) {
  return (
    <form className="panel form-panel" onSubmit={onSubmit}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>New task</h2>
        </div>
      </div>

      <label className="wide-field">
        Project
        <select name="projectId" value={form.projectId} onChange={onChange} required>
          <option value="">Select project</option>
          {projects.map((project) => (
            <option value={project.id} key={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </label>
      <label className="wide-field">
        Task title
        <input name="title" value={form.title} onChange={onChange} required maxLength={160} />
      </label>
      <label className="wide-field">
        Description
        <textarea name="description" value={form.description} onChange={onChange} rows="3" maxLength={1400} />
      </label>
      <label>
        Assign to
        <select name="assignedToId" value={form.assignedToId} onChange={onChange} required>
          <option value="">Select member</option>
          {assignableUsers.map((member) => (
            <option value={member.id} key={member.id}>
              {member.fullName}
            </option>
          ))}
        </select>
      </label>
      <label>
        Status
        <select name="status" value={form.status} onChange={onChange}>
          {STATUSES.map((status) => (
            <option value={status.value} key={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={onChange}>
          {PRIORITIES.map((priority) => (
            <option value={priority.value} key={priority.value}>
              {priority.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Due date
        <input name="dueDate" type="date" value={form.dueDate} onChange={onChange} required />
      </label>

      <button className="button button-primary wide-field" type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create task"}
      </button>
    </form>
  );
}

function ProjectList({ projects }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Projects</p>
          <h2>Progress</h2>
        </div>
      </div>

      <div className="project-list">
        {projects.length === 0 ? (
          <div className="empty-state">No projects available.</div>
        ) : (
          projects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-card-top">
                <div>
                  <h3>{project.name}</h3>
                  <p>{project.description || "No description"}</p>
                </div>
                <span className={project.overdueTasks > 0 ? "badge badge-red" : "badge badge-green"}>
                  {project.progress}%
                </span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${project.progress}%` }} />
              </div>
              <div className="project-meta">
                <span>Due {formatDate(project.dueDate)}</span>
                <span>{project.totalTasks} tasks</span>
                <span>{project.members.length} members</span>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function TaskCard({ task, user, updatingId, onStatusChange }) {
  const canUpdate = isAdmin(user) || task.assignedTo.id === user?.id;

  return (
    <article className={`task-card ${task.overdue ? "task-card-overdue" : ""}`}>
      <div className="task-card-top">
        <span className={`priority priority-${task.priority.toLowerCase()}`}>{priorityLabel(task.priority)}</span>
        {task.overdue ? <span className="badge badge-red">Overdue</span> : null}
      </div>
      <h3>{task.title}</h3>
      <p>{task.description || "No description"}</p>
      <div className="task-meta">
        <span>{task.projectName}</span>
        <span>{task.assignedTo.fullName}</span>
        <span>{formatDate(task.dueDate)}</span>
      </div>
      <label className="status-control">
        Status
        <select
          value={task.status}
          onChange={(event) => onStatusChange(task.id, event.target.value)}
          disabled={!canUpdate || updatingId === task.id}
        >
          {STATUSES.map((status) => (
            <option value={status.value} key={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}

function TaskBoard({ tasks, user, updatingId, onStatusChange }) {
  return (
    <section className="board">
      {STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status.value);

        return (
          <div className="board-column" key={status.value}>
            <div className="column-heading">
              <h2>{status.label}</h2>
              <span>{columnTasks.length}</span>
            </div>
            <div className="task-stack">
              {columnTasks.length === 0 ? (
                <div className="empty-state compact">No tasks</div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    task={task}
                    user={user}
                    updatingId={updatingId}
                    onStatusChange={onStatusChange}
                    key={task.id}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function Filters({ filters, projects, onChange }) {
  return (
    <section className="toolbar">
      <label>
        Search
        <input name="search" value={filters.search} onChange={onChange} placeholder="Task or assignee" />
      </label>
      <label>
        Project
        <select name="projectId" value={filters.projectId} onChange={onChange}>
          <option value="">All projects</option>
          {projects.map((project) => (
            <option value={project.id} key={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Owner
        <select name="mine" value={filters.mine} onChange={onChange}>
          <option value="">All visible</option>
          <option value="true">Assigned to me</option>
        </select>
      </label>
    </section>
  );
}

function TeamPanel({ team }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Team</p>
          <h2>Members</h2>
        </div>
      </div>
      <div className="team-list">
        {team.map((member) => (
          <div className="team-row" key={member.id}>
            <div>
              <strong>{member.fullName}</strong>
              <span>{member.email}</span>
            </div>
            <span className={member.role === "ADMIN" ? "badge badge-blue" : "badge"}>{member.role}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("team-task-token") || "");
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(initialAuthForm);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(Boolean(token));
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [projectForm, setProjectForm] = useState(initialProjectForm);
  const [taskForm, setTaskForm] = useState(initialTaskForm);
  const [filters, setFilters] = useState({ search: "", projectId: "", mine: "" });
  const [updatingId, setUpdatingId] = useState(null);

  async function loadWorkspace(activeToken = token) {
    setLoading(true);
    setPageError("");
    try {
      const [profile, dashboardData, projectData, taskData, teamData] = await Promise.all([
        getProfile(activeToken),
        getDashboard(activeToken),
        getProjects(activeToken),
        getTasks(activeToken),
        getTeam(activeToken)
      ]);

      setUser(profile);
      setDashboard(dashboardData);
      setProjects(projectData);
      setTasks(taskData);
      setTeam(teamData);
    } catch (error) {
      localStorage.removeItem("team-task-token");
      setToken("");
      setUser(null);
      setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadWorkspace(token);
    }
  }, []);

  useEffect(() => {
    if (!taskForm.projectId && projects.length > 0) {
      const firstProject = projects[0];
      setTaskForm((current) => ({
        ...current,
        projectId: String(firstProject.id),
        assignedToId: firstProject.members[0] ? String(firstProject.members[0].id) : ""
      }));
    }
  }, [projects, taskForm.projectId]);

  const assignableUsers = useMemo(() => {
    const project = projects.find((item) => String(item.id) === String(taskForm.projectId));
    return project?.members?.length ? project.members : team;
  }, [projects, taskForm.projectId, team]);

  const filteredTasks = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.projectName.toLowerCase().includes(search) ||
        task.assignedTo.fullName.toLowerCase().includes(search);
      const matchesProject = !filters.projectId || String(task.projectId) === String(filters.projectId);
      const matchesMine = !filters.mine || task.assignedTo.id === user?.id;
      return matchesSearch && matchesProject && matchesMine;
    });
  }, [tasks, filters, user]);

  function handleLogout() {
    localStorage.removeItem("team-task-token");
    setToken("");
    setUser(null);
    setDashboard(null);
    setProjects([]);
    setTasks([]);
  }

  function handleAuthChange(event) {
    const { name, value } = event.target;
    setAuthForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setAuthError("");

    try {
      const payload =
        authMode === "login"
          ? { email: authForm.email, password: authForm.password }
          : {
              fullName: authForm.fullName,
              email: authForm.email,
              password: authForm.password,
              role: authForm.role
            };
      const response = authMode === "login" ? await login(payload) : await register(payload);
      localStorage.setItem("team-task-token", response.token);
      setToken(response.token);
      setUser(response.user);
      await loadWorkspace(response.token);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleProjectChange(event) {
    const { name, value } = event.target;
    setProjectForm((current) => ({ ...current, [name]: value }));
  }

  function handleProjectMemberToggle(memberId) {
    setProjectForm((current) => ({
      ...current,
      memberIds: current.memberIds.includes(memberId)
        ? current.memberIds.filter((id) => id !== memberId)
        : [...current.memberIds, memberId]
    }));
  }

  async function handleCreateProject(event) {
    event.preventDefault();
    setSubmitting(true);
    setPageError("");

    try {
      await createProject(token, {
        ...projectForm,
        dueDate: projectForm.dueDate || null
      });
      setProjectForm(initialProjectForm);
      await loadWorkspace(token);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleTaskChange(event) {
    const { name, value } = event.target;
    setTaskForm((current) => {
      if (name !== "projectId") {
        return { ...current, [name]: value };
      }

      const nextProject = projects.find((project) => String(project.id) === String(value));
      return {
        ...current,
        projectId: value,
        assignedToId: nextProject?.members?.[0] ? String(nextProject.members[0].id) : ""
      };
    });
  }

  async function handleCreateTask(event) {
    event.preventDefault();
    setSubmitting(true);
    setPageError("");

    try {
      await createTask(token, {
        ...taskForm,
        projectId: Number(taskForm.projectId),
        assignedToId: Number(taskForm.assignedToId)
      });
      setTaskForm((current) => ({
        ...initialTaskForm,
        projectId: current.projectId,
        assignedToId: current.assignedToId
      }));
      await loadWorkspace(token);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, status) {
    setUpdatingId(taskId);
    setPageError("");

    try {
      const updatedTask = await updateTaskStatus(token, taskId, status);
      setTasks((current) => current.map((task) => (task.id === taskId ? updatedTask : task)));
      const [dashboardData, projectData] = await Promise.all([getDashboard(token), getProjects(token)]);
      setDashboard(dashboardData);
      setProjects(projectData);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  if (!token || !user) {
    return (
      <AuthPanel
        mode={authMode}
        form={authForm}
        loading={submitting}
        error={authError}
        onChange={handleAuthChange}
        onSubmit={handleAuthSubmit}
        onSwitch={() => {
          setAuthMode((current) => (current === "login" ? "register" : "login"));
          setAuthError("");
        }}
      />
    );
  }

  if (loading) {
    return (
      <main className="loading-shell">
        <div className="loader" />
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Team Task Manager</p>
          <h1>{user.fullName}</h1>
        </div>
        <div className="topbar-actions">
          <span className={isAdmin(user) ? "badge badge-blue" : "badge"}>{user.role}</span>
          <button className="button button-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {pageError ? <p className="page-error">{pageError}</p> : null}

      <Dashboard dashboard={dashboard} />

      <div className="workspace-grid">
        <ProjectList projects={projects} />
        <TeamPanel team={team} />
      </div>

      {isAdmin(user) ? (
        <div className="admin-grid">
          <ProjectForm
            form={projectForm}
            team={team}
            submitting={submitting}
            onChange={handleProjectChange}
            onMemberToggle={handleProjectMemberToggle}
            onSubmit={handleCreateProject}
          />
          <TaskForm
            form={taskForm}
            projects={projects}
            assignableUsers={assignableUsers}
            submitting={submitting}
            onChange={handleTaskChange}
            onSubmit={handleCreateTask}
          />
        </div>
      ) : null}

      <section className="task-section">
        <div className="section-title">
          <div>
            <p className="eyebrow">Tasks</p>
            <h2>Board</h2>
          </div>
          <span>{filteredTasks.length} shown</span>
        </div>
        <Filters filters={filters} projects={projects} onChange={handleFilterChange} />
        <TaskBoard tasks={filteredTasks} user={user} updatingId={updatingId} onStatusChange={handleStatusChange} />
      </section>
    </main>
  );
}
