export function passwordChecks(password: string) {
  return [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[^a-zA-Z0-9\s]/.test(password),
  ];
}
