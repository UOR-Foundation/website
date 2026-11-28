import { lazy, Suspense } from "react";
import FoundationHome from "@/site/FoundationHome";
import { DISCORD_URL } from "@/site/links";
import { RouteWait } from "@/motion/Braille";
import { at, sitePath } from "@/site/base";

const Docs = lazy(() => import("@/docs/Docs"));
const Blog = lazy(() => import("@/blog/Blog"));
const About = lazy(() => import("@/about/About"));
const Agents = lazy(() => import("@/agent/Agents"));
const Framework = lazy(() => import("@/framework/Framework"));
const Discord = lazy(() => import("@/agent/DiscordPosting"));
const Q = lazy(() => import("@/q/Q"));

export default function App() {
  // The site path, without the /ipfs/<cid>/ prefix a path gateway puts in front (src/site/base.ts).
  const path = sitePath();
  if (path === "/discord" || path === "/discord/") {
    window.location.replace(DISCORD_URL);
    return null;
  }
  if (path === "/agents/discord" || path === "/agents/discord/") return <Suspense fallback={<RouteWait className="foundation min-h-screen" />}><Discord /></Suspense>;
  if (path === "/docs") {
    window.location.replace(at(`/docs/${window.location.search}${window.location.hash}`));
    return null;
  }
  if (path.startsWith("/docs/")) return <Suspense fallback={<RouteWait className="foundation dc-root" />}><Docs /></Suspense>;
  if (path === "/blog" || /^\/blog\/[a-z0-9-]+$/.test(path)) {
    window.location.replace(at(`${path}/${window.location.search}${window.location.hash}`));
    return null;
  }
  if (path.startsWith("/blog/")) return <Suspense fallback={<RouteWait className="foundation min-h-screen" />}><Blog /></Suspense>;
  if (path === "/about") {
    window.location.replace(at(`/about/${window.location.search}${window.location.hash}`));
    return null;
  }
  if (path === "/about/") return <Suspense fallback={<RouteWait className="foundation min-h-screen" />}><About /></Suspense>;
  if (path === "/framework") {
    window.location.replace(at(`/framework/${window.location.search}${window.location.hash}`));
    return null;
  }
  if (path === "/framework/") return <Suspense fallback={<RouteWait className="foundation min-h-screen" />}><Framework /></Suspense>;
  if (path === "/q") {
    window.location.replace(at(`/q/${window.location.search}${window.location.hash}`));
    return null;
  }
  if (path === "/q/") return <Suspense fallback={<RouteWait className="foundation min-h-screen" />}><Q /></Suspense>;
  if (path === "/agents") {
    window.location.replace(at(`/agents/${window.location.search}${window.location.hash}`));
    return null;
  }
  if (path === "/agents/") return <Suspense fallback={<RouteWait className="foundation min-h-screen" />}><Agents /></Suspense>;
  return <FoundationHome />;
}
