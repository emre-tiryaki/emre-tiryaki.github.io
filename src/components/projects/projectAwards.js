/* Kupa yalnızca derece alınan yarışma/hackathonlarda; açık kaynak "merge" notu ödül değil. */
export function isAwardedProject(project) {
  return Boolean(project.achievements && (project.isCompetition || project.isHackathon));
}

export function getProjectCategoryKey(project) {
  if (project.isOpenSource) return 'openSource';
  if (project.isCompetition) return 'competition';
  if (project.isHackathon) return 'hackathon';
  return 'project';
}
