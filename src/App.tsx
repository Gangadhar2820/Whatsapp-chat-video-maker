import { useMemo, useState } from "react";
import { ChatScene } from "./components/chat-scene/ChatScene";
import { MessageEditor } from "./components/editor/MessageEditor";
import { ParticipantEditor } from "./components/editor/ParticipantEditor";
import { TimelineBar } from "./components/editor/TimelineBar";
import { VideoSettingsPanel } from "./components/editor/VideoSettingsPanel";
import { DEMO_PROJECT } from "./domain/demoProject";
import type { ChatProject } from "./domain/models";
import { validateProject } from "./domain/validation";
import { buildTimeline } from "./domain/timeline";
import { usePlayback } from "./hooks/usePlayback";

const now = () => new Date().toISOString();

export function App() {
  const [project, setProject] = useState<ChatProject>(DEMO_PROJECT);
  const issues = useMemo(() => validateProject(project), [project]);
  const timeline = useMemo(() => buildTimeline(project), [project]);
  const playback = usePlayback(timeline, project.settings.playbackRate);

  return (
    <div className="app">
      <header className="app-header">
        <strong>WhatsApp Chat Studio</strong>
        <span className="app-subtitle">{project.title}</span>
        <span className="disclaimer">
          {issues.length === 0 ? "All changes valid" : `${issues.length} issue${issues.length === 1 ? "" : "s"} to fix`}
          {" · "}Fictional simulation · not an official WhatsApp product
        </span>
      </header>
      <main className="workspace">
        <aside className="left-column">
          <ParticipantEditor project={project} issues={issues} now={now} onChange={setProject} />
          <MessageEditor project={project} issues={issues} now={now} onChange={setProject} />
        </aside>
        <section className="preview-column">
          <div className="phone-frame">
            <ChatScene project={project} frame={playback.frame} />
          </div>
        </section>
        <aside className="right-column">
          <VideoSettingsPanel project={project} />
        </aside>
      </main>
      <TimelineBar playback={playback} />
    </div>
  );
}
