// The site's own Q corner (src/q/QCorner.tsx), mounted on the host page beside the app's frame. Q is reached
// over the network, which the app's frame has none of, so the orb lives here, outside the holospace, and only
// while the frame shows the home page, as the live site shows it only there. The host says which page is shown
// with a "site:page" event whose detail is the path.
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import QCorner from "@/q/QCorner";
import { mountLinks } from "@/site/base";

function Corner() {
  const [home, setHome] = useState(false);
  useEffect(() => {
    const onPage = (event: Event) => setHome((event as CustomEvent<string>).detail === "/");
    addEventListener("site:page", onPage);
    return () => removeEventListener("site:page", onPage);
  }, []);
  // Once the home page is up and the browser is idle, Q's panel is fetched ahead of the first click, so opening Q
  // costs nothing to load; the service worker then keeps it, named by its hash. Not for a visitor saving data.
  useEffect(() => {
    if (!home || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => { void import("@/q/QPanel"); void import("@/q/QOrb"); });
    return () => cancel(id as number);
  }, [home]);
  return home ? <QCorner /> : null;
}

const mount = document.getElementById("q-corner");
// Links the corner shows ("/q/", docs) are site paths; on an IPFS path gateway they get its prefix.
mountLinks();
if (mount) createRoot(mount).render(<Corner />);
