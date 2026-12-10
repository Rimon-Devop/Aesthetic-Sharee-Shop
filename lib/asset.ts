/** Path to a file in /public that also works under the GitHub Pages sub-path. */
export function asset(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
