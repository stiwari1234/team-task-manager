import { useEffect, useState } from "react";
import {
  createGoal,
  createRoadmap,
  createSkill,
  getAssessments,
  getDashboard,
  getGoals,
  getProfile,
  getRoadmaps,
  getSkills,
  getTraining,
  login,
  register,
  submitAssessment,
  toggleRoadmapStep
} from "./services/api";

const initialSkillForm = {
  name: "",
  category: "Backend",
  proficiencyLevel: "BEGINNER",
  confidenceScore: 50,
  targetScore: 80,
  priorityRank: 3,
  lastPracticedOn: "",
  learningNote: ""
};

const initialGoalForm = {
  skillId: "",
  title: "",
  description: "",
  targetDate: "",
  status: "PLANNED"
};

const initialRoadmapForm = {
  title: "",
  goal: "",
  currentLevel: "Beginner",
  targetLevel: "Advanced"
};

function StatCard({ label, value, helper, tone }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
      <span className="stat-card__helper">{helper}</span>
    </article>
  );
}

function AuthPanel({ mode, form, onChange, onSubmit, onSwitch, loading, error }) {
  return (
    <section className="auth-card">
      <div className="auth-card__copy">
        <span className="eyebrow">newSkillTracker</span>
        <h1>Track skills, generate roadmaps, and grow with purpose.</h1>
        <p>
          Build a real learning workspace with secure login, skill ownership, milestones,
          assessments, targeted training, and roadmap planning.
        </p>
        <div className="auth-card__highlights">
          <span>Spring Boot API</span>
          <span>React dashboard</span>
          <span>PostgreSQL ready</span>
        </div>
        <p className="demo-hint">
          Demo account: <strong>demo@skilltracker.dev</strong> / <strong>password123</strong>
        </p>
      </div>

      <form className="auth-form" onSubmit={onSubmit}>
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        {mode === "register" ? (
          <label>
            Full name
            <input name="fullName" value={form.fullName || ""} onChange={onChange} required />
          </label>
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
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
        </button>
        <button className="secondary-button" type="button" onClick={onSwitch}>
          {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
        </button>
      </form>
    </section>
  );
}

function SectionHeader({ title, description, action }) {
  return (
    <div className="section-header">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function SkillForm({ form, onChange, onSubmit, loading }) {
  return (
    <form className="panel panel--form" onSubmit={onSubmit}>
      <SectionHeader title="Add Skill" description="Add a tracked skill and generate a practice path." />
      <div className="form-grid">
        <label>
          Skill name
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>
          Category
          <select name="category" value={form.category} onChange={onChange}>
            <option>Backend</option>
            <option>Frontend</option>
            <option>Database</option>
            <option>DevOps</option>
            <option>Testing</option>
            <option>System Design</option>
          </select>
        </label>
        <label>
          Level
          <select name="proficiencyLevel" value={form.proficiencyLevel} onChange={onChange}>
            <option>BEGINNER</option>
            <option>INTERMEDIATE</option>
            <option>ADVANCED</option>
            <option>EXPERT</option>
          </select>
        </label>
        <label>
          Confidence score
          <input
            name="confidenceScore"
            type="number"
            min="1"
            max="100"
            value={form.confidenceScore}
            onChange={onChange}
            required
          />
        </label>
        <label>
          Target score
          <input
            name="targetScore"
            type="number"
            min="1"
            max="100"
            value={form.targetScore}
            onChange={onChange}
            required
          />
        </label>
        <label>
          Priority rank
          <input
            name="priorityRank"
            type="number"
            min="1"
            max="10"
            value={form.priorityRank}
            onChange={onChange}
            required
          />
        </label>
        <label>
          Last practiced
          <input name="lastPracticedOn" type="date" value={form.lastPracticedOn} onChange={onChange} />
        </label>
        <label className="form-grid__wide">
          Learning note
          <textarea name="learningNote" rows="3" value={form.learningNote} onChange={onChange} />
        </label>
      </div>
      <button className="primary-button" type="submit" disabled={loading}>
        {loading ? "Saving..." : "Add skill"}
      </button>
    </form>
  );
}

function GoalForm({ form, skills, onChange, onSubmit, loading }) {
  return (
    <form className="panel panel--form" onSubmit={onSubmit}>
      <SectionHeader title="Create Goal" description="Turn skill growth into a concrete deadline-driven plan." />
      <div className="form-grid">
        <label>
          Skill
          <select name="skillId" value={form.skillId} onChange={onChange} required>
            <option value="">Select a skill</option>
            {skills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={onChange}>
            <option>PLANNED</option>
            <option>IN_PROGRESS</option>
            <option>COMPLETED</option>
            <option>ON_HOLD</option>
          </select>
        </label>
        <label className="form-grid__wide">
          Goal title
          <input name="title" value={form.title} onChange={onChange} required />
        </label>
        <label className="form-grid__wide">
          Description
          <textarea name="description" rows="3" value={form.description} onChange={onChange} required />
        </label>
        <label>
          Target date
          <input name="targetDate" type="date" value={form.targetDate} onChange={onChange} required />
        </label>
      </div>
      <button className="primary-button" type="submit" disabled={loading || skills.length === 0}>
        {loading ? "Saving..." : "Create goal"}
      </button>
    </form>
  );
}

function RoadmapForm({ form, onChange, onSubmit, loading }) {
  return (
    <form className="panel panel--form" onSubmit={onSubmit}>
      <SectionHeader
        title="Generate Roadmap"
        description="Create a personalized learning roadmap inspired by your original Node project."
      />
      <div className="form-grid">
        <label className="form-grid__wide">
          Roadmap title
          <input name="title" value={form.title} onChange={onChange} required />
        </label>
        <label className="form-grid__wide">
          Learning goal
          <textarea name="goal" rows="3" value={form.goal} onChange={onChange} required />
        </label>
        <label>
          Current level
          <select name="currentLevel" value={form.currentLevel} onChange={onChange}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </label>
        <label>
          Target level
          <select name="targetLevel" value={form.targetLevel} onChange={onChange}>
            <option>Intermediate</option>
            <option>Advanced</option>
            <option>Expert</option>
          </select>
        </label>
      </div>
      <button className="primary-button" type="submit" disabled={loading}>
        {loading ? "Generating..." : "Create roadmap"}
      </button>
    </form>
  );
}

function SkillsTable({ skills }) {
  return (
    <section className="panel">
      <SectionHeader title="Tracked Skills" description="This is your real user-owned skill inventory." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Skill</th>
              <th>Category</th>
              <th>Level</th>
              <th>Confidence</th>
              <th>Target</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((skill) => (
              <tr key={skill.id}>
                <td>
                  <strong>{skill.name}</strong>
                  <span className="table-note">{skill.learningNote || "No note yet"}</span>
                </td>
                <td>{skill.category}</td>
                <td>{skill.proficiencyLevel}</td>
                <td>{skill.confidenceScore}%</td>
                <td>{skill.targetScore}%</td>
                <td>P{skill.priorityRank}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function GoalList({ goals }) {
  return (
    <section className="panel">
      <SectionHeader title="Goals" description="Focused milestones for the next stretch of growth." />
      <div className="stack-list">
        {goals.map((goal) => (
          <article className="goal-card" key={goal.id}>
            <div>
              <span className={`badge badge--${goal.status.toLowerCase()}`}>{goal.status.replace("_", " ")}</span>
              <h3>{goal.title}</h3>
              <p>{goal.description}</p>
            </div>
            <div className="goal-card__aside">
              <span>{goal.skillName}</span>
              <strong>{goal.targetDate}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function RoadmapPanel({ roadmaps, onToggle }) {
  return (
    <section className="panel">
      <SectionHeader title="Personalized Roadmaps" description="Break a big learning target into clear, trackable steps." />
      {roadmaps.length === 0 ? (
        <div className="empty-state">
          <strong>No roadmap yet</strong>
          <p>Create one above and the backend will save it in PostgreSQL for your account.</p>
        </div>
      ) : (
        <div className="stack-list">
          {roadmaps.map((roadmap) => (
            <article className="roadmap-card" key={roadmap.id}>
              <div className="roadmap-card__header">
                <div>
                  <span className="chip">{roadmap.currentLevel} to {roadmap.targetLevel}</span>
                  <h3>{roadmap.title}</h3>
                  <p>{roadmap.introduction}</p>
                </div>
                <strong>{roadmap.progress}% complete</strong>
              </div>

              <div className="progress-bar" aria-hidden="true">
                <span style={{ width: `${roadmap.progress}%` }} />
              </div>

              <div className="roadmap-step-list">
                {roadmap.steps.map((step) => (
                  <label className="roadmap-step" key={step.id}>
                    <input
                      type="checkbox"
                      checked={step.completed}
                      onChange={() => onToggle(roadmap.id, step.id)}
                    />
                    <div>
                      <strong>{step.stepOrder}. {step.title}</strong>
                      <p>{step.description}</p>
                      {step.resources.map((resource) => (
                        <a key={resource.id} href={resource.url} rel="noreferrer" target="_blank">
                          {resource.type}: {resource.title}
                        </a>
                      ))}
                    </div>
                  </label>
                ))}
              </div>

              <div className="roadmap-columns">
                <div>
                  <h4>Projects</h4>
                  <ul className="insight-list">
                    {roadmap.projects.map((project) => (
                      <li key={project}>{project}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Tips</h4>
                  <ul className="insight-list">
                    {roadmap.tips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function AssessmentPanel({ assessments, activeAssessmentId, answers, onStart, onSelect, onSubmit, result }) {
  const active = assessments.find((assessment) => assessment.id === activeAssessmentId) || null;

  return (
    <section className="panel">
      <SectionHeader title="Assessments" description="Test yourself and let scores update your skill confidence." />
      <div className="assessment-layout">
        <div className="assessment-list">
          {assessments.map((assessment) => (
            <button
              className={`assessment-card ${assessment.id === activeAssessmentId ? "assessment-card--active" : ""}`}
              key={assessment.id}
              onClick={() => onStart(assessment.id)}
              type="button"
            >
              <span>{assessment.skillName}</span>
              <strong>{assessment.title}</strong>
              <small>
                {assessment.difficulty} • {assessment.questionCount} questions
              </small>
            </button>
          ))}
        </div>

        <div className="assessment-detail">
          {active ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onSubmit(active.id);
              }}
            >
              <h3>{active.title}</h3>
              <p className="muted-copy">Answer every question, submit once, and review your training advice.</p>
              <div className="stack-list">
                {active.questions.map((question, index) => (
                  <article className="question-card" key={question.id}>
                    <strong>
                      {index + 1}. {question.prompt}
                    </strong>
                    <label>
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={answers[question.id] === "A"}
                        onChange={() => onSelect(question.id, "A")}
                      />
                      {question.optionA}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={answers[question.id] === "B"}
                        onChange={() => onSelect(question.id, "B")}
                      />
                      {question.optionB}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={answers[question.id] === "C"}
                        onChange={() => onSelect(question.id, "C")}
                      />
                      {question.optionC}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={answers[question.id] === "D"}
                        onChange={() => onSelect(question.id, "D")}
                      />
                      {question.optionD}
                    </label>
                  </article>
                ))}
              </div>
              <button className="primary-button" type="submit">
                Submit assessment
              </button>
              {result ? (
                <div className="result-card">
                  <strong>
                    Latest result: {result.score}/{result.totalQuestions}
                  </strong>
                  <p>{result.feedback}</p>
                </div>
              ) : null}
            </form>
          ) : (
            <div className="empty-state">
              <strong>Select an assessment</strong>
              <p>Your tests live here. Complete one to update your tracked growth.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TrainingPanel({ resources }) {
  return (
    <section className="panel">
      <SectionHeader title="Training Queue" description="Actionable resources to help you close the next gap." />
      <div className="training-grid">
        {resources.map((resource) => (
          <article className="training-card" key={resource.id}>
            <span className="chip">{resource.skillName}</span>
            <h3>{resource.title}</h3>
            <p>{resource.description}</p>
            <div className="training-card__footer">
              <span>{resource.type}</span>
              <span>{resource.estimatedMinutes} min</span>
            </div>
            <a href={resource.url} target="_blank" rel="noreferrer">
              Open resource
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function InsightsPanel({ items }) {
  return (
    <section className="panel">
      <SectionHeader title="Insights" description="Signals pulled from your goals, tests, and training data." />
      <ul className="insight-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function parseNumericFormValue(name, value) {
  const numericFields = new Set(["confidenceScore", "targetScore", "priorityRank", "skillId"]);
  return numericFields.has(name) && value !== "" ? Number(value) : value;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("newSkillTrackerToken") || "");
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ fullName: "", email: "", password: "" });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [profile, setProfile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [skills, setSkills] = useState([]);
  const [goals, setGoals] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [training, setTraining] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [pageError, setPageError] = useState("");
  const [skillForm, setSkillForm] = useState(initialSkillForm);
  const [goalForm, setGoalForm] = useState(initialGoalForm);
  const [roadmapForm, setRoadmapForm] = useState(initialRoadmapForm);
  const [savingSkill, setSavingSkill] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);
  const [savingRoadmap, setSavingRoadmap] = useState(false);
  const [activeAssessmentId, setActiveAssessmentId] = useState(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(null);

  async function loadWorkspace(activeToken) {
    const [profileData, dashboardData, skillData, goalData, assessmentData, trainingData, roadmapData] = await Promise.all([
      getProfile(activeToken),
      getDashboard(activeToken),
      getSkills(activeToken),
      getGoals(activeToken),
      getAssessments(activeToken),
      getTraining(activeToken),
      getRoadmaps(activeToken)
    ]);

    setProfile(profileData);
    setDashboard(dashboardData);
    setSkills(skillData);
    setGoals(goalData);
    setAssessments(assessmentData);
    setTraining(trainingData);
    setRoadmaps(roadmapData);
    setGoalForm((current) => ({ ...current, skillId: current.skillId || skillData[0]?.id || "" }));
    if (!activeAssessmentId && assessmentData[0]) {
      setActiveAssessmentId(assessmentData[0].id);
    }
  }

  useEffect(() => {
    if (!token) {
      return;
    }

    loadWorkspace(token).catch((error) => {
      setPageError(error.message);
      localStorage.removeItem("newSkillTrackerToken");
      setToken("");
    });
  }, [token]);

  function handleAuthFieldChange(event) {
    const { name, value } = event.target;
    setAuthForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const response =
        authMode === "login" ? await login(authForm) : await register(authForm);
      localStorage.setItem("newSkillTrackerToken", response.token);
      setToken(response.token);
      setProfile(response.user);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleSkillFieldChange(event) {
    const { name, value } = event.target;
    setSkillForm((current) => ({ ...current, [name]: parseNumericFormValue(name, value) }));
  }

  function handleGoalFieldChange(event) {
    const { name, value } = event.target;
    setGoalForm((current) => ({ ...current, [name]: parseNumericFormValue(name, value) }));
  }

  function handleRoadmapFieldChange(event) {
    const { name, value } = event.target;
    setRoadmapForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAddSkill(event) {
    event.preventDefault();
    setSavingSkill(true);
    setPageError("");

    try {
      await createSkill(token, skillForm);
      setSkillForm(initialSkillForm);
      await loadWorkspace(token);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setSavingSkill(false);
    }
  }

  async function handleAddGoal(event) {
    event.preventDefault();
    setSavingGoal(true);
    setPageError("");

    try {
      await createGoal(token, goalForm);
      setGoalForm((current) => ({ ...initialGoalForm, skillId: current.skillId || skills[0]?.id || "" }));
      await loadWorkspace(token);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setSavingGoal(false);
    }
  }

  async function handleAddRoadmap(event) {
    event.preventDefault();
    setSavingRoadmap(true);
    setPageError("");

    try {
      await createRoadmap(token, roadmapForm);
      setRoadmapForm(initialRoadmapForm);
      await loadWorkspace(token);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setSavingRoadmap(false);
    }
  }

  function handleAssessmentAnswer(questionId, selectedOption) {
    setAssessmentAnswers((current) => ({ ...current, [questionId]: selectedOption }));
  }

  async function handleAssessmentSubmit(assessmentId) {
    const active = assessments.find((assessment) => assessment.id === assessmentId);
    if (!active) {
      return;
    }

    const hasUnanswered = active.questions.some((question) => !assessmentAnswers[question.id]);
    if (hasUnanswered) {
      setPageError("Answer every question before submitting the assessment.");
      return;
    }

    const answers = active.questions.map((question) => ({
      questionId: question.id,
      selectedOption: assessmentAnswers[question.id]
    }));

    try {
      setPageError("");
      const result = await submitAssessment(token, assessmentId, answers);
      setAssessmentResult(result);
      await loadWorkspace(token);
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function handleRoadmapToggle(roadmapId, stepId) {
    try {
      setPageError("");
      const updatedRoadmap = await toggleRoadmapStep(token, roadmapId, stepId);
      setRoadmaps((current) => current.map((item) => (item.id === updatedRoadmap.id ? updatedRoadmap : item)));
    } catch (error) {
      setPageError(error.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem("newSkillTrackerToken");
    setToken("");
    setProfile(null);
    setDashboard(null);
    setSkills([]);
    setGoals([]);
    setAssessments([]);
    setTraining([]);
    setRoadmaps([]);
    setAssessmentResult(null);
    setAssessmentAnswers({});
  }

  if (!token) {
    return (
      <main className="auth-shell">
        <AuthPanel
          mode={authMode}
          form={authForm}
          onChange={handleAuthFieldChange}
          onSubmit={handleAuthSubmit}
          onSwitch={() => setAuthMode((current) => (current === "login" ? "register" : "login"))}
          loading={authLoading}
          error={authError}
        />
      </main>
    );
  }

  if (!dashboard || !profile) {
    return (
      <main className="app-shell loading-shell">
        <p>Loading your workspace...</p>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero__copy">
          <span className="eyebrow">newSkillTracker Workspace</span>
          <h1>{profile.fullName}, this is your real growth system.</h1>
          <p>
            Every skill, roadmap, goal, assessment, and training resource in this dashboard belongs
            to your account and updates through the Spring Boot API.
          </p>
        </div>
        <div className="hero__actions">
          <div className="hero__meta">
            <span>{profile.email}</span>
            <strong>{dashboard.userName}</strong>
          </div>
          <button className="secondary-button" onClick={handleLogout} type="button">
            Sign out
          </button>
        </div>
      </section>

      {pageError ? <p className="page-error">{pageError}</p> : null}

      <section className="stats-grid">
        <StatCard
          label="Tracked skills"
          value={dashboard.totalSkills}
          helper="Owned by your account"
          tone="amber"
        />
        <StatCard
          label="Roadmaps"
          value={roadmaps.length}
          helper="Saved in PostgreSQL"
          tone="teal"
        />
        <StatCard
          label="Assessments taken"
          value={dashboard.assessmentsTaken}
          helper="Latest quiz history"
          tone="coral"
        />
        <StatCard
          label="Average confidence"
          value={`${Math.round(dashboard.averageConfidence)}%`}
          helper="Across all skills"
          tone="indigo"
        />
      </section>

      <section className="workspace-grid workspace-grid--triple">
        <SkillForm form={skillForm} onChange={handleSkillFieldChange} onSubmit={handleAddSkill} loading={savingSkill} />
        <GoalForm form={goalForm} skills={skills} onChange={handleGoalFieldChange} onSubmit={handleAddGoal} loading={savingGoal} />
        <RoadmapForm form={roadmapForm} onChange={handleRoadmapFieldChange} onSubmit={handleAddRoadmap} loading={savingRoadmap} />
      </section>

      <section className="workspace-grid workspace-grid--wide">
        <SkillsTable skills={skills} />
        <InsightsPanel items={dashboard.insights} />
      </section>

      <GoalList goals={goals} />
      <RoadmapPanel roadmaps={roadmaps} onToggle={handleRoadmapToggle} />

      <AssessmentPanel
        assessments={assessments}
        activeAssessmentId={activeAssessmentId}
        answers={assessmentAnswers}
        onStart={(assessmentId) => {
          setActiveAssessmentId(assessmentId);
          setAssessmentResult(null);
          setPageError("");
        }}
        onSelect={handleAssessmentAnswer}
        onSubmit={handleAssessmentSubmit}
        result={assessmentResult}
      />

      <TrainingPanel resources={training} />
    </main>
  );
}
