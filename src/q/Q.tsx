import { useEffect } from "react";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/400.css";
import SiteHeader from "@/site/SiteHeader";
import QPanel from "./QPanel";
import { Q_LEAD, Q_TITLE } from "./site";

/** /q/: Q, the Foundation's agent. The orb and the question box are the page; an exchange fills it once asked. */
export default function Q() {
  useEffect(() => { document.title = `${Q_TITLE} · The UOR Foundation`; window.scrollTo(0, 0); }, []);
  return (
    <div className="foundation flex min-h-[100dvh] flex-col bg-[hsl(var(--fd-bg))] text-[hsl(var(--fd-fg))]">
      <SiteHeader />
      <main className="flex flex-1 flex-col px-5 pb-[max(2vh,0px)]">
        <h1 className="sr-only">{Q_TITLE}</h1>
        <p className="sr-only">{Q_LEAD}</p>
        <QPanel autoFocus />
      </main>
    </div>
  );
}
