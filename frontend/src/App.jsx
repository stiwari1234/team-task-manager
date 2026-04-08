import { useEffect, useState } from "react";
import { getDashboard } from "./services/api";

function StatCard({ label, value, accent }) {
  return (
    <article className="stat-card">
      <span className="stat-card__label">{label}</span>
      <strong className={`stat-card__value stat-card__value--${accent}`}>{value}</strong>
    </article>
  );
}

function SkillList({ skills }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Priority Skills</h2>
        <p>Skills that deserve the most attention right now.</p>
      </div>
      <div className="skill-grid">
        {skills.map((skill) => (
          <article className="skill-card" key={skill.id}>
            <div className="skill-card__top">
              <span className="chip">{skill.category}</span>
              <span className="priority">P{skill.priorityRank}</span>
            </div>
            <h3>{skill.name}</h3>
            <p className="muted">{skill.learningNote}</p>
            <div className="skill-meta">
              <span>{skill.proficiencyLevel}</span>
              <span>{skill.confidenceScore}% confidence</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function GoalTimeline({ goals }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Learning Goals</h2>
        <p>Active roadmap for the next phase of growth.</p>
      </div>
      <div className="goal-list">
        {goals.map((goal) => (
          <article className="goal-item" key={goal.id}>
            <div>
              <span className={`goal-status goal-status--${goal.status.toLowerCase()}`}>
                {goal.status.replace("_", " ")}
              </span>
              <h3>{goal.title}</h3>
              <p>{goal.description}</p>
            </div>
            <div className="goal-item__aside">
              <span>{goal.skillName}</span>
              <strong>{goal.targetDate}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function InsightPanel({ insights }) {
  return (
    <section className="panel panel--insight">
      <div className="panel__header">
        <h2>Growth Insights</h2>
        <p>Helpful prompts that make the tracker feel intelligent.</p>
      </div>
      <ul className="insight-list">
        {insights.map((insight) => (
          <li key={insight}>{insight}</li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    getDashboard().then(setDashboard);
  }, []);

  if (!dashboard) {
    return (
      <main className="app-shell loading-shell">
        <p>Loading your growth dashboard...</p>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero__content">
          <span className="eyebrow">Skill Tracker Application</span>
          <h1>Build your career growth system, not just a to-do list.</h1>
          <p>
            A smart dashboard for tracking skills, targeting gaps, and planning deliberate learning in
            a way that feels modern and portfolio-worthy.
          </p>
        </div>
        <div className="hero__stats">
          <StatCard label="Tracked Skills" value={dashboard.totalSkills} accent="amber" />
          <StatCard label="Active Goals" value={dashboard.activeGoals} accent="teal" />
          <StatCard
            label="Avg Confidence"
            value={`${Math.round(dashboard.averageConfidenceScore)}%`}
            accent="coral"
          />
        </div>
      </section>

      <section className="stats-row">
        <StatCard label="Completed Goals" value={dashboard.completedGoals} accent="teal" />
        <StatCard label="Focus Skills" value={dashboard.prioritySkills.length} accent="amber" />
        <StatCard label="Insight Signals" value={dashboard.insights.length} accent="coral" />
      </section>

      <div className="content-grid">
        <SkillList skills={dashboard.prioritySkills} />
        <InsightPanel insights={dashboard.insights} />
      </div>

      <GoalTimeline goals={dashboard.upcomingGoals} />
    </main>
  );
}
