import { ChatScene } from "./components/chat-scene/ChatScene";
import { MessagesPanel, ParticipantsPanel } from "./components/editor/EditorPanels";
import { TimelineBar } from "./components/editor/TimelineBar";
import { VideoSettingsPanel } from "./components/editor/VideoSettingsPanel";
import { DEMO_PROJECT } from "./domain/demoProject";

export function App() {
  const project = DEMO_PROJECT;
  return (
    <div className="app">
      <header className="app-header">
        <strong>WhatsApp Chat Studio</strong>
        <span className="app-subtitle">{project.title}</span>
        <span className="disclaimer">Fictional simulation · not an official WhatsApp product</span>
      </header>
      <main className="workspace">
        <aside className="left-column">
          <ParticipantsPanel project={project} />
          <MessagesPanel project={project} />
        </aside>
        <section className="preview-column">
          <div className="phone-frame">
            <ChatScene project={project} messages={project.messages} />
          </div>
        </section>
        <aside className="right-column">
          <VideoSettingsPanel project={project} />
        </aside>
      </main>
      <TimelineBar />
    </div>
  );
}
