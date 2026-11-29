// The version of the running app, from package.json, or undefined when the
// build did not record one (a test run outside npm scripts, for example).
export function getAppVersion(): string | undefined {
  return typeof APP_VERSION === "string" && APP_VERSION
    ? APP_VERSION
    : undefined;
}

// Parses "major.minor.patch" (missing parts count as 0), or undefined for
// anything else.
function parseVersion(version: string): number[] | undefined {
  const parts = version.trim().split(".");
  if (parts.length === 0 || parts.length > 3) return undefined;
  const numbers = parts.map((part) =>
    /^\d+$/.test(part) ? Number(part) : NaN,
  );
  if (numbers.some((value) => Number.isNaN(value))) return undefined;
  while (numbers.length < 3) numbers.push(0);
  return numbers;
}

// Negative when a is older than b, positive when newer, 0 when equal, and
// undefined when either is not a version.
export function compareVersions(a: string, b: string): number | undefined {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (!left || !right) return undefined;
  for (let index = 0; index < 3; index++) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return 0;
}
