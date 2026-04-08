const fallbackDashboard = {
  totalSkills: 3,
  activeGoals: 3,
  completedGoals: 0,
  averageConfidenceScore: 71.3,
  prioritySkills: [
    {
      id: 1,
      name: "Spring Boot",
      category: "Backend",
      proficiencyLevel: "ADVANCED",
      confidenceScore: 82,
      priorityRank: 1,
      lastPracticedOn: "2026-04-06",
      learningNote: "Strong on APIs, now focusing on security and testing."
    },
    {
      id: 2,
      name: "React.js",
      category: "Frontend",
      proficiencyLevel: "INTERMEDIATE",
      confidenceScore: 74,
      priorityRank: 2,
      lastPracticedOn: "2026-04-07",
      learningNote: "Comfortable with components and hooks, improving architecture choices."
    },
    {
      id: 3,
      name: "Docker",
      category: "DevOps",
      proficiencyLevel: "BEGINNER",
      confidenceScore: 58,
      priorityRank: 3,
      lastPracticedOn: "2026-03-31",
      learningNote: "Needs more real deployment practice."
    }
  ],
  upcomingGoals: [
    {
      id: 1,
      title: "Build secure login flow",
      description: "Add JWT authentication and role-based route protection.",
      targetDate: "2026-04-22",
      status: "IN_PROGRESS",
      skillId: 1,
      skillName: "Spring Boot"
    },
    {
      id: 2,
      title: "Create analytics dashboard widgets",
      description: "Design visually strong frontend cards for progress and focus areas.",
      targetDate: "2026-04-15",
      status: "PLANNED",
      skillId: 2,
      skillName: "React.js"
    },
    {
      id: 3,
      title: "Containerize the full stack app",
      description: "Prepare Docker setup for backend, frontend, and database.",
      targetDate: "2026-04-29",
      status: "PLANNED",
      skillId: 3,
      skillName: "Docker"
    }
  ],
  insights: [
    "Focus on Docker next. Confidence is still below 70%.",
    "Current momentum is strongest in Spring Boot through goal: Build secure login flow."
  ]
};

async function fetchJson(path, fallback) {
  try {
    const response = await fetch(`http://localhost:8080${path}`);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    return fallback;
  }
}

export function getDashboard() {
  return fetchJson("/api/dashboard", fallbackDashboard);
}
