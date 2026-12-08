import type { ChatProject } from "../../domain/models";
import { buildTimeline, stateAt, type VisibleMessage } from "../../domain/timeline";

interface ExportOptions {
  onProgress?: (progress: number) => void;
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [""];
}

function drawChatFrame(canvas: HTMLCanvasElement, project: ChatProject, elapsedMs: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas rendering is not available.");

  const w = canvas.width;
  const h = canvas.height;
  const s = w / 1080;
  const timeline = buildTimeline(project);
  const frame = stateAt(timeline, elapsedMs);
  const contact = project.participants.find((participant) => participant.id !== project.selfParticipantId);

  ctx.fillStyle = "#0b141a";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(134,150,160,0.07)";
  for (let y = 20 * s; y < h; y += 18 * s) {
    for (let x = 12 * s; x < w; x += 18 * s) ctx.fillRect(x, y, 1.5 * s, 1.5 * s);
  }

  let y = 0;
  if (project.settings.showStatusBar) {
    ctx.fillStyle = "#111b21";
    ctx.fillRect(0, 0, w, 34 * s);
    ctx.fillStyle = "#d1d7db";
    ctx.font = `${13 * s}px system-ui`;
    ctx.fillText("9:41", 24 * s, 23 * s);
    ctx.fillText("● ● ●  100%", w - 118 * s, 23 * s);
    y += 34 * s;
  }

  ctx.fillStyle = "#202c33";
  ctx.fillRect(0, y, w, 138 * s);
  ctx.fillStyle = "#8696a0";
  ctx.font = `${15 * s}px system-ui`;
  ctx.fillText("‹", 18 * s, y + 88 * s);
  ctx.fillStyle = "#3b4a54";
  ctx.beginPath();
  ctx.arc(91 * s, y + 69 * s, 40 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9edef";
  ctx.textAlign = "center";
  ctx.font = `600 ${18 * s}px system-ui`;
  const initials = (contact?.name ?? "C").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  ctx.fillText(initials, 91 * s, y + 76 * s);
  ctx.textAlign = "left";
  ctx.fillStyle = "#e9edef";
  ctx.font = `600 ${28 * s}px system-ui`;
  ctx.fillText(contact?.name ?? "Contact", 150 * s, y + 62 * s);
  ctx.fillStyle = "#8696a0";
  ctx.font = `${20 * s}px system-ui`;
  ctx.fillText(frame.typing ? "typing…" : (contact?.statusText ?? ""), 150 * s, y + 95 * s);
  ctx.fillStyle = "#8696a0";
  ctx.font = `600 ${24 * s}px system-ui`;
  ctx.fillText("⋮", w - 32 * s, y + 73 * s);
  y += 138 * s;

  const composerHeight = 118 * s;
  const contentBottom = h - composerHeight;
  ctx.fillStyle = "#1f2c34";
  ctx.fillRect(0, h - composerHeight, w, composerHeight);
  ctx.fillStyle = "#2a3942";
  roundedRect(ctx, 28 * s, h - 96 * s, w - 180 * s, 74 * s, 37 * s);
  ctx.fill();
  ctx.fillStyle = "#8696a0";
  ctx.font = `${24 * s}px system-ui`;
  ctx.fillText("Message", 68 * s, h - 48 * s);
  ctx.fillStyle = "#005c4b";
  ctx.beginPath();
  ctx.arc(w - 62 * s, h - 58 * s, 40 * s, 0, Math.PI * 2);
  ctx.fill();

  const bubbleFont = `${26 * s}px system-ui`;
  ctx.font = bubbleFont;
  const bubbleGap = 10 * s;
  let bubbleBottom = contentBottom - 20 * s;

  const bubbles: Array<{ message: VisibleMessage; typing?: boolean }> = frame.visibleMessages.map((message) => ({ message }));
  if (frame.typing) bubbles.push({ message: { messageId: "typing", senderId: frame.typing.senderId, outgoing: false, text: "", timestampLabel: "", receipt: undefined }, typing: true });

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const item = bubbles[i]!;
    if (item.typing) {
      const typingWidth = 112 * s;
      const typingHeight = 62 * s;
      bubbleBottom -= typingHeight;
      ctx.fillStyle = "#202c33";
      roundedRect(ctx, 32 * s, bubbleBottom, typingWidth, typingHeight, 12 * s);
      ctx.fill();
      ctx.fillStyle = "#8696a0";
      for (let dot = 0; dot < 3; dot++) {
        ctx.beginPath();
        ctx.arc((55 + dot * 30) * s, bubbleBottom + 31 * s, 5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      bubbleBottom -= bubbleGap;
      continue;
    }

    const message = item.message;
    const maxWidth = w * 0.76;
    const lines = wrapText(ctx, message.text, maxWidth - 52 * s);
    const textHeight = lines.length * 34 * s;
    const bubbleHeight = textHeight + 42 * s;
    const bubbleWidth = Math.min(maxWidth, Math.max(...lines.map((line) => ctx.measureText(line).width)) + 52 * s);
    bubbleBottom -= bubbleHeight;
    const bubbleX = message.outgoing ? w - bubbleWidth - 32 * s : 32 * s;
    ctx.fillStyle = message.outgoing ? "#005c4b" : "#202c33";
    roundedRect(ctx, bubbleX, bubbleBottom, bubbleWidth, bubbleHeight, 12 * s);
    ctx.fill();
    ctx.fillStyle = "#e9edef";
    ctx.font = bubbleFont;
    ctx.textBaseline = "top";
    lines.forEach((line, index) => ctx.fillText(line, bubbleX + 18 * s, bubbleBottom + 12 * s + index * 34 * s));
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#8696a0";
    ctx.font = `${18 * s}px system-ui`;
    ctx.textAlign = "right";
    const receipt = message.receipt === "read" ? "✓✓" : message.receipt === "delivered" ? "✓✓" : message.receipt ? "✓" : "";
    ctx.fillText(`${message.timestampLabel}${receipt ? `  ${receipt}` : ""}`, bubbleX + bubbleWidth - 16 * s, bubbleBottom + bubbleHeight - 10 * s);
    if (message.receipt === "read") ctx.fillStyle = "#53bdeb";
    ctx.textAlign = "left";
    bubbleBottom -= bubbleGap;
  }

  ctx.font = `${18 * s}px system-ui`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#8696a0";
  roundedRect(ctx, w / 2 - 70 * s, y + 15 * s, 140 * s, 38 * s, 10 * s);
  ctx.fill();
  ctx.fillStyle = "#d1d7db";
  ctx.fillText("Today", w / 2, y + 41 * s);
  ctx.textAlign = "left";
}

export async function exportWebM(project: ChatProject, options: ExportOptions = {}): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = project.settings.width;
  canvas.height = project.settings.height;
  const stream = canvas.captureStream?.(project.settings.fps);
  if (!stream) throw new Error("Canvas video capture is not supported in this browser.");

  const mimeType = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
    .find((candidate) => MediaRecorder.isTypeSupported(candidate));
  if (!mimeType) throw new Error("A supported WebM recorder was not found.");

  const timeline = buildTimeline(project);
  if (timeline.durationMs === 0) throw new Error("Add at least one valid text message before exporting.");

  let audioContext: AudioContext | null = null;
  let audioDestination: MediaStreamAudioDestinationNode | null = null;
  if (project.settings.soundEnabled) {
    audioContext = new AudioContext();
    audioDestination = audioContext.createMediaStreamDestination();
    await audioContext.resume();
  }

  const exportStream = audioDestination
    ? new MediaStream([...stream.getVideoTracks(), ...audioDestination.stream.getAudioTracks()])
    : stream;
  const recorder = new MediaRecorder(exportStream, { mimeType, videoBitsPerSecond: 8_000_000 });
  const chunks: Blob[] = [];
  recorder.addEventListener("dataavailable", (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  });

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.addEventListener("error", () => reject(new Error("Video encoding failed.")), { once: true });
    recorder.addEventListener("stop", () => resolve(new Blob(chunks, { type: mimeType })), { once: true });
  });

  recorder.start(100);
  const wallDurationMs = timeline.durationMs / project.settings.playbackRate;
  const started = performance.now();
  let previousElapsed = 0;
  while (performance.now() - started < wallDurationMs) {
    const wallElapsed = performance.now() - started;
    const elapsed = wallElapsed * project.settings.playbackRate;
    drawChatFrame(canvas, project, elapsed);
    if (audioContext && audioDestination) {
      for (const schedule of timeline.schedules) {
        if (previousElapsed < schedule.appearAtMs && schedule.appearAtMs <= elapsed) {
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          oscillator.frequency.value = schedule.outgoing ? 520 : 420;
          gain.gain.setValueAtTime(0.035, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.08);
          oscillator.connect(gain);
          gain.connect(audioDestination);
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.08);
        }
      }
    }
    previousElapsed = elapsed;
    options.onProgress?.(Math.min(1, wallElapsed / wallDurationMs));
    await new Promise((resolve) => setTimeout(resolve, 1000 / project.settings.fps));
  }
  drawChatFrame(canvas, project, timeline.durationMs);
  options.onProgress?.(1);
  recorder.stop();
  stream.getTracks().forEach((track) => track.stop());
  const blob = await stopped;
  if (audioContext) await audioContext.close();
  return blob;
}
