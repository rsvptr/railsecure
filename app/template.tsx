import type { ReactNode } from "react";

// A template remounts on every navigation, so each route change replays the
// page-enter animation while the header and footer stay put.
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
