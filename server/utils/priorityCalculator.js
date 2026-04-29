/**
 * Priority Calculator
 * Computes a priorityScore (0–10) and priorityLevel (HIGH/MEDIUM/LOW)
 * based on deadline proximity, user-defined importance, and behavior patterns.
 *
 * Formula:
 *   priorityScore = (deadlineScore * 0.5) + (importanceScore * 0.3) + (behaviorScore * 0.2)
 */

// ─── Deadline Score ───────────────────────────────────────────────────────────
const getDeadlineScore = (deadline) => {
  const now = new Date();
  const diffMs = new Date(deadline) - now;
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 0)    return 10; // already overdue → max urgency
  if (diffHours < 24)   return 10; // < 24 hours
  if (diffHours < 72)   return 7;  // < 3 days
  if (diffHours < 168)  return 5;  // < 7 days
  return 2;                         // more than a week away
};

// ─── Importance Score ─────────────────────────────────────────────────────────
const getImportanceScore = (importance) => {
  // importance is 1–5, normalize to 0–10
  return (importance / 5) * 10;
};

// ─── Behavior Score ───────────────────────────────────────────────────────────
/**
 * @param {number} delayRate     - ratio of delayed tasks (0–1). Higher = more delays
 * @param {number} completionRate - ratio of completed tasks (0–1). Higher = more done
 */
const getBehaviorScore = (delayRate = 0, completionRate = 0) => {
  let score = 5; // neutral baseline

  // High delay rate increases urgency
  if (delayRate > 0.7)       score += 3;
  else if (delayRate > 0.4)  score += 1.5;

  // High completion rate decreases urgency (user is on top of things)
  if (completionRate > 0.7)       score -= 2;
  else if (completionRate > 0.4)  score -= 1;

  // Clamp between 0 and 10
  return Math.min(10, Math.max(0, score));
};

// ─── Priority Level Classification ───────────────────────────────────────────
const getPriorityLevel = (score) => {
  if (score >= 8) return 'HIGH';
  if (score >= 5) return 'MEDIUM';
  return 'LOW';
};

/**
 * Main exported function.
 * @param {Object} params
 * @param {Date}   params.deadline
 * @param {number} params.importance     - 1 to 5
 * @param {number} params.delayRate      - 0 to 1 (optional)
 * @param {number} params.completionRate - 0 to 1 (optional)
 * @returns {{ priorityScore: number, priorityLevel: string }}
 */
export const calculatePriority = ({ deadline, importance, delayRate = 0, completionRate = 0 }) => {
  const deadlineScore   = getDeadlineScore(deadline);
  const importanceScore = getImportanceScore(importance);
  const behaviorScore   = getBehaviorScore(delayRate, completionRate);

  const priorityScore = parseFloat(
    ((deadlineScore * 0.5) + (importanceScore * 0.3) + (behaviorScore * 0.2)).toFixed(2)
  );

  const priorityLevel = getPriorityLevel(priorityScore);

  return { priorityScore, priorityLevel };
};

/**
 * Compute user behavior rates from their task history.
 * @param {Array} tasks - array of Task documents for a user
 * @returns {{ delayRate: number, completionRate: number }}
 */
export const computeBehaviorRates = (tasks) => {
  if (!tasks || tasks.length === 0) return { delayRate: 0, completionRate: 0 };

  const total = tasks.length;
  const delayed   = tasks.filter((t) => t.delayCount > 0).length;
  const completed = tasks.filter((t) => t.completed).length;

  return {
    delayRate:      parseFloat((delayed / total).toFixed(2)),
    completionRate: parseFloat((completed / total).toFixed(2)),
  };
};
