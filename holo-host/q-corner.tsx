// The site's own Q corner (src/q/QCorner.tsx), mounted on the host page beside the app's frame. Q is reached
// over the network, which the app's frame has none of, so the orb lives here, outside the holospace, and only
// while the frame shows the home page, as the live site shows it only there. The host says which page is shown
// with a "site:page" event whose detail is the path.
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import QCorner from "@/q/QCorner";

function Corner() {
  const [home, setHome] = useState(false);
  useEffect(() => {
    const onPage = (event: Event) => setHome((event as CustomEvent<string>).detail === "/");
    addEventListener("site:page", onPage);
    return () => removeEventListener("site:page", onPage);
  }, []);
  return home ? <QCorner /> : null;
}

const mount = document.getElementById("q-corner");
if (mount) createRoot(mount).render(<Corner />);
