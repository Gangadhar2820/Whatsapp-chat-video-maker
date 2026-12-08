import type { ChatProject } from "../../domain/models";

interface Props {
  project: ChatProject;
  exportProgress: number | null;
  exporting: boolean;
  exportError: string | null;
  onChange: (project: ChatProject) => void;
  onExport: () => void;
  now: () => string;
}

export function VideoSettingsPanel({ project, exportProgress, exporting, exportError, onChange, onExport, now }: Props) {
  const s = project.settings;
  const update = (patch: Partial<ChatProject["settings"]>) =>
    onChange({ ...project, settings: { ...project.settings, ...patch }, updatedAt: now() });

  return (
    <section className="panel">
      <h2 className="panel-title">Video</h2>
      <div className="stack">
        <label className="field">
          <span>Portrait size</span>
          <select className="input" value={`${s.width}x${s.height}`}
            onChange={(e) => {
              const [width, height] = e.target.value.split("x").map(Number);
              if (width && height) update({ width, height });
            }}>
            <option value="1080x1920">1080 × 1920 (Full HD)</option>
            <option value="720x1280">720 × 1280 (HD)</option>
            <option value="540x960">540 × 960 (Compact)</option>
          </select>
        </label>
        <label className="field">
          <span>Frame rate</span>
          <select className="input" value={s.fps} onChange={(e) => update({ fps: Number(e.target.value) as 30 | 60 })}>
            <option value={30}>30 FPS</option>
            <option value={60}>60 FPS</option>
          </select>
        </label>
        <label className="field">
          <span>Playback speed</span>
          <select className="input" value={s.playbackRate}
            onChange={(e) => update({ playbackRate: Number(e.target.value) })}>
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={1.5}>1.5×</option>
            <option value={2}>2×</option>
          </select>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={s.showStatusBar} onChange={(e) => update({ showStatusBar: e.target.checked })} />
          <span>Status bar</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={s.showDeviceFrame} onChange={(e) => update({ showDeviceFrame: e.target.checked })} />
          <span>Preview device frame</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={s.soundEnabled} onChange={(e) => update({ soundEnabled: e.target.checked })} />
          <span>Include audio track</span>
        </label>
      </div>
      <button type="button" className="btn btn-primary export-btn" onClick={onExport} disabled={exporting}>
        {exporting ? `Exporting ${Math.round((exportProgress ?? 0) * 100)}%` : "Export WebM video"}
      </button>
      {exportError && <p className="error">{exportError}</p>}
      <p className="note">Exports only the 9:16 chat scene as a playable WebM file. MP4 is not claimed because browser encoders vary.</p>
    </section>
  );
}
