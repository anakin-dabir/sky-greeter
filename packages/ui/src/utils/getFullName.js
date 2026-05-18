export function getFullName(user) {
  if (!user) return "";
  const firstName = user.firstName || "";
  const lastName = user.lastName || "";
  return String(`${firstName} ${lastName}`).trim();
}
