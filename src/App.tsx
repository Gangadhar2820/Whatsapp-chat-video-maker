import { useEffect, useMemo, useState } from "react";
import { ChatScene } from "./components/chat-scene/ChatScene";
import { MessageEditor } from "./components/editor/MessageEditor";
import { ParticipantEditor } from "./components/editor/ParticipantEditor";
import { TimelineBar } from "./components/editor/TimelineBar";
import { VideoSettingsPanel } from "./components/editor/VideoSettingsPanel";
import type { ChatProject } from "./domain/models";
import { validateProject } from "./domain/validation";
import { buildTimeline } from "./domain/timeline";
import { usePlayback } from "./hooks/usePlayback";
import { createProject } from "./domain/projectOps";
import { loadProjects, saveProjects } from "./services/persistence/projectStore";
import { exportWebM } from "./services/export/webmExporter";

const now = () => new Date().toISOString();

export function App() {
  const initial = useMemo(() => loadProjects(), []);
  const [projects, setProjects] = useState<ChatProject[]>(initial.projects);
  const [activeId, setActiveId] = useState(initial.activeId ?? initial.projects[0]!.id);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const project = projects.find((item) => item.id === activeId) ?? projects[0]!;

  useEffect(() => {
    saveProjects(projects, activeId);
  }, [projects, activeId]);

  const setProject = (next: ChatProject) => {
    setProjects((current) => current.map((item) => (item.id === next.id ? next : item)));
  };

  const createNewProject = () => {
    const next = createProject(now());
    setProjects((current) => [...current, next]);
    setActiveId(next.id);
  };

  const deleteActiveProject = () => {
    if (projects.length === 1) {
      const next = createProject(now());
      setProjects([next]);
      setActiveId(next.id);
      return;
    }
    const remaining = projects.filter((item) => item.id !== project.id);
    setProjects(remaining);
    setActiveId(remaining[0]!.id);
  };

  const handleExport = async () => {
    if (issues.length > 0) {
      setExportError("Fix the project validation issues before exporting.");
      return;
    }
    setExporting(true);
    setExportProgress(0);
    setExportError(null);
    try {
      const blob = await exportWebM(project, { onProgress: setExportProgress });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${project.title.trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "chat"}.webm`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Video export failed.");
    } finally {
      setExporting(false);
    }
  };
  const issues = useMemo(() => validateProject(project), [project]);
  const timeline = useMemo(() => buildTimeline(project), [project]);
  const playback = usePlayback(timeline, project.settings.playbackRate);

  return (
    <div className="app">
      <header className="app-header">
        <strong>WhatsApp Chat Studio</strong>
        <select
          className="project-select"
          aria-label="Current project"
          value={project.id}
          onChange={(e) => setActiveId(e.target.value)}
        >
          {projects.map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </select>
        <input
          className="project-title"
          aria-label="Project title"
          value={project.title}
          maxLength={80}
          onChange={(e) => setProject({ ...project, title: e.target.value, updatedAt: now() })}
        />
        <button type="button" className="btn btn-active" onClick={createNewProject}>New project</button>
        <button type="button" className="btn btn-danger" onClick={deleteActiveProject}>Delete</button>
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
          <div className={`phone-frame${project.settings.showDeviceFrame ? " device-frame" : ""}`}>
            <ChatScene project={project} frame={playback.frame} />
          </div>
        </section>
        <aside className="right-column">
          <VideoSettingsPanel
            project={project}
            exportProgress={exportProgress}
            exporting={exporting}
            exportError={exportError}
            onChange={setProject}
            onExport={handleExport}
            now={now}
          />
        </aside>
      </main>
      <TimelineBar playback={playback} />
    </div>
  );
}
