export function verifyAppPassword(password: string): boolean {
  const expected = process.env.APP_PASSWORD;
  if (!expected) {
    throw new Error("APP_PASSWORD não está definida");
  }
  return password === expected;
}