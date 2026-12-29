export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

function daysBetween(dateAString, dateBString) {
  const a = new Date(dateAString);
  const b = new Date(dateBString);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

/**
 * Automatically derives prioritized Next Actions from:
 * 1. Upcoming scheduled interviews
 * 2. Pending or overdue follow-up reminders
 * 3. Current application statuses
 */
export function deriveNextActions(
  applications = [],
  interviews = [],
  followUps = []
) {
  const today = getTodayISO();
  const actions = [];
  const coveredKeys = new Set();

  // 1. Upcoming interviews (highest priority)
  const upcomingInterviews = [...interviews]
    .filter((item) => item.result === 'Pending' && item.interviewDate >= today)
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

  upcomingInterviews.forEach((interview) => {
    const isToday = interview.interviewDate === today;
    const roundLabel = interview.round ? interview.round.toLowerCase() : '';
    const actionText = isToday
      ? `Attend ${roundLabel} interview${interview.interviewTime ? ` at ${interview.interviewTime}` : ''}`
      : `Prepare for ${roundLabel} interview`;

    actions.push({
      id: `int-${interview._id || interview.id}`,
      company: interview.company,
      role: interview.role,
      action: actionText,
      detail: `Scheduled on ${interview.interviewDate} (${interview.mode})`,
      priority: isToday ? 'Urgent' : 'High',
      targetRoute: '/interviews',
    });

    coveredKeys.add(interview.company.toLowerCase());
  });

  // 2. Pending / Overdue follow-up reminders
  const pendingFollowUps = [...followUps]
    .filter((item) => item.status === 'Pending')
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

  pendingFollowUps.forEach((reminder) => {
    const isOverdue = reminder.followUpDate < today;
    const targetPerson = reminder.hrName ? reminder.hrName : 'HR';
    actions.push({
      id: `fol-${reminder._id || reminder.id}`,
      company: reminder.company,
      role: '',
      action: `Follow up with ${targetPerson}`,
      detail: isOverdue
        ? `Overdue since ${reminder.followUpDate}`
        : `Scheduled for ${reminder.followUpDate}`,
      priority: isOverdue ? 'Urgent' : 'Medium',
      targetRoute: '/followups',
    });

    coveredKeys.add(reminder.company.toLowerCase());
  });

  // 3. Application status-based suggested actions
  applications.forEach((app) => {
    if (app.status === 'Rejected') return;

    const companyKey = app.company.toLowerCase();
    // Avoid cluttering with duplicate status action if interview/follow-up already exists for this company
    if (coveredKeys.has(companyKey)) return;

    let action = 'Wait for response';
    let priority = 'Normal';
    let detail = `${app.role} · Status: ${app.status}`;

    switch (app.status) {
      case 'Assessment':
        action = 'Complete assessment';
        priority = 'High';
        break;
      case 'Shortlisted':
        action = 'Follow up with HR for interview slot';
        priority = 'Medium';
        break;
      case 'Interview':
        action = 'Prepare for interview';
        priority = 'High';
        break;
      case 'Selected':
        action = 'Review offer details and respond';
        priority = 'High';
        break;
      case 'On Hold':
        action = 'Check in with HR for update';
        priority = 'Low';
        break;
      case 'Applied':
      default: {
        const ageDays = daysBetween(app.appliedDate, today);
        if (ageDays >= 7) {
          action = 'Follow up with HR';
          detail = `${app.role} · Applied ${ageDays} days ago`;
          priority = 'Medium';
        } else {
          action = 'Wait for response';
          priority = 'Normal';
        }
        break;
      }
    }

    actions.push({
      id: `app-${app._id || app.id}`,
      company: app.company,
      role: app.role,
      action,
      detail,
      priority,
      targetRoute: '/applications',
    });
  });

  return actions;
}
