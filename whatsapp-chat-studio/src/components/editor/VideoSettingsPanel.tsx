import type { ChatProject } from "../../domain/models";

export function VideoSettingsPanel({ project }: { project: ChatProject }) {
  const s = project.settings;
  const rows: Array<[string, string]> = [
    ["Dimensions", `${s.width} × ${s.height} (9:16)`],
    ["Frame rate", `${s.fps} FPS`],
    ["Playback speed", `${s.playbackRate}×`],
    ["Status bar", s.showStatusBar ? "On" : "Off"],
    ["Device frame", s.showDeviceFrame ? "On" : "Off"],
    ["Sound", s.soundEnabled ? "On" : "Off"],
  ];
  return (
    <section className="panel">
      <h2 className="panel-title">Video</h2>
      <dl className="settings-grid">
        {rows.map(([label, value]) => (
          <div key={label} className="settings-row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="note">Adjustable settings and MP4 export arrive in Phase 5.</p>
    </section>
  );
}
