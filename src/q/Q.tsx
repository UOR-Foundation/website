import { useEffect } from "react";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/400.css";
import SiteHeader from "@/site/SiteHeader";
import { FD_EYEBROW, FD_LEAD, FD_SECTION } from "@/site/type";
import QPanel from "./QPanel";
import { Q_LEAD, Q_TITLE } from "./site";

/** /q/: Q, the Foundation's agent, as an orb a visitor can ask. */
export default function Q() {
  useEffect(() => { document.title = `${Q_TITLE} · The UOR Foundation`; window.scrollTo(0, 0); }, []);
  return (
    <div className="foundation min-h-screen bg-[hsl(var(--fd-bg))] text-[hsl(var(--fd-fg))]">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-6 pb-24 pt-12 md:pt-16">
        <header className="mx-auto mb-8 max-w-3xl text-center">
          <p className={`${FD_EYEBROW} mb-4`}>// Q</p>
          <h1 className={FD_SECTION}>{Q_TITLE}</h1>
          <p className={`${FD_LEAD} mx-auto mt-5 max-w-2xl text-balance`}>{Q_LEAD}</p>
        </header>
        <QPanel autoFocus />
      </main>
    </div>
  );
}
