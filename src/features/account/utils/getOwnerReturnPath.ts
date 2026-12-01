const blockedPaths = ["/owner/account/edit", "/sitter/account/edit", "/login", "/signup", "/auth"];

function hasControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });
}

export function getOwnerReturnPath(returnTo: string | null, fromProfile = false): string {
  if (
    !returnTo ||
    !returnTo.startsWith("/") ||
    returnTo.startsWith("//") ||
    returnTo.includes("\\") ||
    hasControlCharacters(returnTo)
  ) {
    return "/";
  }

  try {
    const baseOrigin = "https://pot.local";
    const target = new URL(returnTo, baseOrigin);
    const pathname = decodeURIComponent(target.pathname);

    if (
      target.origin !== baseOrigin ||
      pathname.startsWith("//") ||
      pathname.includes("\\") ||
      hasControlCharacters(pathname) ||
      (fromProfile && (pathname === "/owner/profile" || pathname.startsWith("/owner/profile/"))) ||
      blockedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
    ) {
      return "/";
    }

    return target.pathname + target.search + target.hash;
  } catch {
    return "/";
  }
}
