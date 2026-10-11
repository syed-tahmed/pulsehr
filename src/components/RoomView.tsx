import { useEffect, useState } from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  Users,
  MessageSquare,
  Hand,
  Circle,
  PenLine,
  Settings,
  MoreHorizontal,
  Copy,
  Check,
} from "lucide-react";
import { cn } from "../utils/cn";

interface Participant {
  id: string;
  name: string;
  image?: string; // undefined = camera off (avatar tile)
  pillClass: string;
  accentFrom: string;
  accentTo: string;
}

const PARTICIPANTS: Participant[] = [
  {
    id: "p1",
    name: "Mustamik Chowdhry",
    image: undefined,
    pillClass: "bg-violet-200 text-violet-900 dark:bg-violet-300",
    accentFrom: "from-violet-500",
    accentTo: "to-indigo-600",
  },
  {
    id: "p2",
    name: "Noor Alam Sadi",
    image: "/images/room-person1.jpg",
    pillClass: "bg-amber-300 text-amber-950 dark:bg-amber-300",
    accentFrom: "from-amber-500",
    accentTo: "to-orange-600",
  },
  {
    id: "p3",
    name: "Syed Tahmid Ahmed",
    image: "/images/room-person2.jpg",
    pillClass: "bg-rose-200 text-rose-900 dark:bg-rose-300",
    accentFrom: "from-rose-500",
    accentTo: "to-pink-600",
  },
  {
    id: "p4",
    name: "Jami Bakth Mojumdar",
    image: "/images/room-person3.jpg",
    pillClass: "bg-orange-200 text-orange-900 dark:bg-orange-300",
    accentFrom: "from-sky-500",
    accentTo: "to-blue-600",
  },
];

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 3).toUpperCase();
}

/* ---------------- control pill button ---------------- */

function ControlButton({
  active,
  danger,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  danger?: boolean;
  onClick?: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200",
        danger
          ? "bg-red-600 text-white shadow-lg shadow-red-600/40 hover:bg-red-500"
          : active
            ? "bg-white/20 text-white hover:bg-white/30"
            : "text-gray-400 hover:bg-white/10 hover:text-white"
      )}
    >
      {children}
    </button>
  );
}

/* ---------------- main room view ---------------- */

export default function RoomView({ onLeave }: { onLeave: () => void }) {
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [handUp, setHandUp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTile, setActiveTile] = useState<string | null>("p2");
  const [seconds, setSeconds] = useState(12 * 60 + 34);

  // meeting timer
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  async function copyLink() {
    const link = `https://pulsehr.io/room/design-sync-4x7k`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="overflow-hidden rounded-3xl bg-[#101112] p-3 shadow-2xl dark:bg-[#0b0c0d] sm:p-4">
      {/* top bar */}
      <div className="mb-3 flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-gray-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Design Sync · 4 participants
          </span>
          <span className="hidden text-xs font-medium tabular-nums text-gray-500 sm:block">
            {mm}:{ss}
          </span>
          {recording && (
            <span className="flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-[11px] font-bold text-red-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
              REC
            </span>
          )}
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-medium text-gray-400">
          Room: pulsehr.io/room/design-sync-4x7k
        </span>
      </div>

      {/* participant grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:min-h-[480px] lg:min-h-[560px]">
        {PARTICIPANTS.map((p, i) => {
          const isSelfMutedTile = p.id === "p1" && (muted || camOff);
          const showAvatar = !p.image || isSelfMutedTile;
          const isActive = activeTile === p.id;
          return (
            <div
              key={p.id}
              onClick={() => setActiveTile(p.id)}
              className={cn(
                "group relative cursor-pointer overflow-hidden rounded-2xl bg-neutral-900 transition-all duration-300",
                "min-h-[220px] md:min-h-0",
                isActive
                  ? "ring-2 ring-emerald-400/80 ring-offset-2 ring-offset-[#101112]"
                  : "ring-1 ring-white/5 hover:ring-white/15"
              )}
            >
              {showAvatar ? (
                <div className="flex h-full min-h-[220px] items-center justify-center bg-neutral-900">
                  <div
                    className={cn(
                      "flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br text-xl font-bold text-white shadow-lg",
                      p.accentFrom,
                      p.accentTo
                    )}
                  >
                    {initials(p.name)}
                  </div>
                </div>
              ) : (
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              )}

              {/* subtle top gradient */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 to-transparent" />

              {/* tile menu dot */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTile(p.id);
                }}
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-white shadow-md transition hover:bg-blue-400"
                aria-label={`Options for ${p.name}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>

              {/* mute indicator on self tile */}
              {isSelfMutedTile && (
                <span className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-red-600/90 text-white">
                  <MicOff className="h-3.5 w-3.5" />
                </span>
              )}

              {/* name pill */}
              <span
                className={cn(
                  "absolute bottom-3 left-3 rounded-full px-4 py-1.5 text-xs font-bold shadow-lg",
                  p.pillClass
                )}
              >
                {p.name}
                {i === 0 && " (You)"}
              </span>

              {/* hand raised marker */}
              {handUp && p.id === "p1" && (
                <span className="absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow">
                  <Hand className="h-3.5 w-3.5" />
                </span>
              )}

              {/* sharing overlay */}
              {sharing && p.id === "p2" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                  <div className="text-center">
                    <MonitorUp className="mx-auto h-8 w-8 text-emerald-400" />
                    <p className="mt-2 text-xs font-semibold text-gray-200">
                      Screen sharing — Noor Alam Sadi
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* control bar */}
      <div className="mt-4 flex justify-center">
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#1c1d1f] px-4 py-2.5 shadow-xl sm:gap-2.5">
          {/* copy link */}
          <button
            onClick={copyLink}
            className="flex items-center gap-2 rounded-full bg-[#2a2b2e] px-4 py-2.5 text-xs font-semibold text-gray-200 transition hover:bg-[#353639]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                Copy Link
                <Copy className="h-3.5 w-3.5" />
              </>
            )}
          </button>

          <ControlButton
            label={muted ? "Unmute" : "Mute"}
            active={!muted}
            onClick={() => setMuted((v) => !v)}
          >
            {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </ControlButton>

          <ControlButton
            label={camOff ? "Start video" : "Stop video"}
            active={!camOff}
            onClick={() => setCamOff((v) => !v)}
          >
            {camOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
          </ControlButton>

          <ControlButton
            label="Share screen"
            active={sharing}
            onClick={() => setSharing((v) => !v)}
          >
            <MonitorUp className="h-5 w-5" />
          </ControlButton>

          <ControlButton label="Leave meeting" danger onClick={onLeave}>
            <PhoneOff className="h-5 w-5" />
          </ControlButton>

          <ControlButton label="Participants">
            <Users className="h-5 w-5" />
          </ControlButton>

          <ControlButton label="Chat">
            <MessageSquare className="h-5 w-5" />
          </ControlButton>

          <ControlButton
            label={handUp ? "Lower hand" : "Raise hand"}
            active={handUp}
            onClick={() => setHandUp((v) => !v)}
          >
            <Hand className="h-5 w-5" />
          </ControlButton>

          <ControlButton
            label={recording ? "Stop recording" : "Start recording"}
            active={recording}
            onClick={() => setRecording((v) => !v)}
          >
            <Circle
              className={cn("h-4 w-4", recording ? "fill-red-500 text-red-500" : "text-gray-400")}
            />
          </ControlButton>

          <ControlButton label="Whiteboard">
            <PenLine className="h-5 w-5" />
          </ControlButton>

          <ControlButton label="Settings">
            <Settings className="h-5 w-5" />
          </ControlButton>
        </div>
      </div>
    </div>
  );
}
