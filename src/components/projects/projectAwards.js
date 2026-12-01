/* Kupa yalnızca derece alınan yarışma/hackathonlarda; açık kaynak "merge" notu ödül değil. */
export function isAwardedProject(project) {
  return Boolean(project.achievements && (project.isCompetition || project.isHackathon));
}
