import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Brain, Home, Target, Trophy, BarChart2, User, Settings, Bell,
  ArrowLeft, ChevronRight, Zap, Flame, Star, Play, Pause, Check,
  RotateCcw, MoreHorizontal, AlertTriangle, BookOpen, X, Globe,
  Lock, Eye, EyeOff, Timer, Clock, Award, List, Shield, Moon,
  Volume2, Coffee, LogOut, Wifi, Plus, Trash2,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────────

type Screen =
  | "splash" | "login" | "home" | "timer" | "distraction"
  | "challenge" | "xp_reward" | "challenges" | "leaderboard"
  | "analytics" | "rewards" | "profile" | "settings";

// ── Data ───────────────────────────────────────────────────────────────────────

const weeklyData = [
  { day: "Mon", hours: 3.5 },
  { day: "Tue", hours: 5.0 },
  { day: "Wed", hours: 2.0 },
  { day: "Thu", hours: 6.5 },
  { day: "Fri", hours: 4.0 },
  { day: "Sat", hours: 1.5 },
  { day: "Sun", hours: 4.5 },
];

const leaderboardData = [
  { rank: 1, name: "Alex Chen",    xp: 8420, avatar: "AC", streak: 21, college: "MIT",      isYou: false },
  { rank: 2, name: "Priya Sharma", xp: 7890, avatar: "PS", streak: 18, college: "Stanford", isYou: false },
  { rank: 3, name: "Marcus Lee",   xp: 7340, avatar: "ML", streak: 15, college: "Berkeley", isYou: false },
  { rank: 4, name: "You",          xp: 6250, avatar: "YO", streak: 7,  college: "NYU",      isYou: true  },
  { rank: 5, name: "Sara Kim",     xp: 5980, avatar: "SK", streak: 12, college: "Columbia", isYou: false },
  { rank: 6, name: "Raj Patel",    xp: 5420, avatar: "RP", streak: 9,  college: "Cornell",  isYou: false },
  { rank: 7, name: "Emma Davis",   xp: 4890, avatar: "ED", streak: 6,  college: "Yale",     isYou: false },
];

const badges = [
  { id: 1, name: "Focus Warrior", icon: "🛡️", desc: "5 sessions in a row",   unlocked: true  },
  { id: 2, name: "Week Streak",   icon: "🔥", desc: "7-day streak",           unlocked: true  },
  { id: 3, name: "Deep Diver",    icon: "🏊", desc: "2-hour focus session",   unlocked: true  },
  { id: 4, name: "Social Detox",  icon: "📵", desc: "Block 10 distractions",  unlocked: true  },
  { id: 5, name: "Early Bird",    icon: "🌅", desc: "Focus before 8 am",      unlocked: false },
  { id: 6, name: "Night Owl",     icon: "🦉", desc: "Focus after 10 pm",      unlocked: false },
  { id: 7, name: "XP King",       icon: "👑", desc: "Reach 10,000 XP",        unlocked: false },
  { id: 8, name: "Scholar",       icon: "📚", desc: "Log 50 total hours",     unlocked: false },
];

const dailyChallenges = [
  { id: 1, title: "2-Hour Deep Focus",  desc: "Complete a 2-hour focus session",  xp: 100, done: true,  icon: "🎯", progress: undefined, total: undefined },
  { id: 2, title: "No Reels Morning",   desc: "Avoid Reels before noon",          xp: 75,  done: true,  icon: "🌅", progress: undefined, total: undefined },
  { id: 3, title: "3 Pomodoros",        desc: "Finish 3 pomodoro sessions",       xp: 60,  done: false, icon: "🍅", progress: 2,         total: 3         },
  { id: 4, title: "Mindful Break",      desc: "Take a 5-min breathing break",     xp: 30,  done: false, icon: "🧘", progress: undefined, total: undefined },
  { id: 5, title: "Study Buddy",        desc: "Invite a friend to focus together",xp: 50,  done: false, icon: "👥", progress: undefined, total: undefined },
];

// ── Shared ─────────────────────────────────────────────────────────────────────

function StatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`flex justify-between items-center px-5 pt-3 pb-1 text-xs font-semibold ${dark ? "text-white/90" : "text-slate-600"}`}>
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        <div className="flex gap-0.5 items-end">
          {[3, 5, 7, 9].map((h, i) => (
            <div
              key={i}
              style={{ height: h }}
              className={`w-[3px] rounded-sm ${i < 3 ? (dark ? "bg-white" : "bg-slate-600") : (dark ? "bg-white/40" : "bg-slate-300")}`}
            />
          ))}
        </div>
        <Wifi size={11} />
        <div className="flex items-center">
          <div className="w-5 h-[11px] border border-current rounded-[3px] relative">
            <div className="absolute inset-[2px] w-[60%] bg-current rounded-[1px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function BottomNav({ active, onNavigate }: { active: string; onNavigate: (s: Screen) => void }) {
  const items: { id: Screen; label: string; Icon: React.FC<{ size?: number; strokeWidth?: number }> }[] = [
    { id: "home",        label: "Home",    Icon: Home    },
    { id: "challenges",  label: "Quests",  Icon: Target  },
    { id: "leaderboard", label: "Ranks",   Icon: Trophy  },
    { id: "analytics",   label: "Stats",   Icon: BarChart2 },
    { id: "profile",     label: "Profile", Icon: User    },
  ];

  return (
    <div className="flex items-center justify-around px-1 pt-2 pb-3 bg-white border-t border-slate-100 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
      {items.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className="flex flex-col items-center gap-0.5 px-3 py-1"
          >
            <div className={`relative transition-transform ${isActive ? "scale-110" : ""}`}>
              <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
              {isActive && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full" />}
            </div>
            <span className={`text-[10px] font-semibold transition-colors ${isActive ? "text-blue-600" : "text-slate-400"}`}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ── Screens ────────────────────────────────────────────────────────────────────

function SplashScreen({ onNext }: { onNext: () => void }) {
  useEffect(() => {
    const t = setTimeout(onNext, 2600);
    return () => clearTimeout(t);
  }, [onNext]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 relative overflow-hidden">
      <div className="absolute -top-28 -right-28 w-80 h-80 rounded-full bg-white/5" />
      <div className="absolute -bottom-36 -left-36 w-96 h-96 rounded-full bg-white/5" />
      <div className="absolute top-1/3 -right-12 w-52 h-52 rounded-full bg-green-400/15" />

      <div className="flex flex-col items-center gap-7 z-10">
        <div className="w-28 h-28 bg-white rounded-[32px] shadow-2xl shadow-blue-900/30 flex items-center justify-center">
          <Brain size={52} className="text-blue-600" />
        </div>
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
            FocusQuest
          </h1>
          <p className="text-blue-100 mt-2.5 text-base font-medium">Level up your focus game</p>
        </div>
        <div className="flex gap-2.5 mt-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-white/60 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-14 text-center z-10">
        <p className="text-blue-200/80 text-xs font-semibold tracking-[0.2em] uppercase">Your study companion</p>
      </div>
    </div>
  );
}

function LoginScreen({ onNext }: { onNext: () => void }) {
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-50 to-slate-50 overflow-hidden">
      <div className="bg-gradient-to-br from-blue-700 to-blue-500 pt-14 pb-20 px-6 text-white flex-shrink-0">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-lg">
            <Brain size={24} className="text-blue-600" />
          </div>
          <span className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>FocusQuest</span>
        </div>
        <h2 className="text-3xl font-bold mt-1 leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
          Welcome back!
        </h2>
        <p className="text-blue-100 text-sm mt-1.5">Your streak is waiting 🔥</p>
      </div>

      <div className="-mt-10 mx-4 bg-white rounded-3xl shadow-xl shadow-blue-100/60 p-6 flex-1 overflow-y-auto">
        <div className="flex bg-slate-100 rounded-2xl p-1 mb-6">
          {(["login", "signup"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t ? "bg-white shadow text-blue-600" : "text-slate-400"
              }`}
            >
              {t === "login" ? "Log In" : "Sign Up"}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {tab === "signup" && (
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Full Name</label>
              <div className="mt-2 flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3 border border-slate-200">
                <User size={16} className="text-slate-400 flex-shrink-0" />
                <input
                  placeholder="Jordan Smith"
                  className="bg-transparent flex-1 text-sm outline-none text-slate-700 placeholder-slate-300 min-w-0"
                />
              </div>
            </div>
          )}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email</label>
            <div className="mt-2 flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3 border border-slate-200">
              <Globe size={16} className="text-slate-400 flex-shrink-0" />
              <input
                placeholder="you@university.edu"
                className="bg-transparent flex-1 text-sm outline-none text-slate-700 placeholder-slate-300 min-w-0"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Password</label>
            <div className="mt-2 flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3 border border-slate-200">
              <Lock size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                className="bg-transparent flex-1 text-sm outline-none text-slate-700 placeholder-slate-300 min-w-0"
              />
              <button onClick={() => setShowPass(!showPass)} className="flex-shrink-0">
                {showPass ? <EyeOff size={16} className="text-slate-400" /> : <Eye size={16} className="text-slate-400" />}
              </button>
            </div>
          </div>

          {tab === "login" && (
            <div className="text-right -mt-1">
              <button className="text-xs text-blue-600 font-semibold">Forgot password?</button>
            </div>
          )}

          <button
            onClick={onNext}
            className="mt-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-blue-200 active:scale-[0.98] transition-transform"
          >
            {tab === "login" ? "Log In" : "Create Account"}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium">or continue with</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <button className="flex items-center justify-center gap-3 border border-slate-200 rounded-2xl py-3.5 font-semibold text-sm text-slate-600">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-500 via-yellow-400 to-blue-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[9px] font-black">G</span>
            </div>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}

function HomeScreen({ onNavigate, onExtension }: { onNavigate: (s: Screen) => void; onExtension: () => void }) {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 px-5 pt-1 pb-20 rounded-b-[36px] flex-shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-blue-200 text-xs font-semibold uppercase tracking-wide">Good afternoon,</p>
            <h2 className="text-white text-xl font-bold mt-0.5" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Jordan 👋
            </h2>
          </div>
          <div className="flex gap-2">
            <button className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
              <Bell size={17} className="text-white" />
            </button>
            <button
              onClick={() => onNavigate("settings")}
              className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center"
            >
              <Settings size={17} className="text-white" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 -mt-12 overflow-y-auto pb-20 px-4 space-y-3">
        {/* Focus Score hero */}
        <div className="bg-white rounded-3xl shadow-lg shadow-blue-100/70 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Today's Focus Score</p>
              <div className="flex items-end gap-2 mt-1">
                <span className="text-5xl font-bold text-blue-600" style={{ fontFamily: "'Poppins', sans-serif" }}>85</span>
                <span className="text-slate-400 text-sm mb-2">/100</span>
                <span className="text-green-500 text-xs font-bold mb-2 bg-green-50 px-1.5 py-0.5 rounded-full">+3 today</span>
              </div>
            </div>
            <div className="relative w-[76px] h-[76px] flex-shrink-0">
              <svg viewBox="0 0 80 80" className="-rotate-90 w-[76px] h-[76px]">
                <circle cx="40" cy="40" r="33" fill="none" stroke="#EFF6FF" strokeWidth="8" />
                <circle
                  cx="40" cy="40" r="33" fill="none" stroke="#2563EB" strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 33 * 0.85} ${2 * Math.PI * 33 * 0.15}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Brain size={22} className="text-blue-600" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "XP",     value: "2,450",  Icon: Zap,   col: "text-amber-500",  bg: "bg-amber-50"  },
              { label: "Streak", value: "7 days", Icon: Flame, col: "text-orange-500", bg: "bg-orange-50" },
              { label: "Level",  value: "Lv. 12", Icon: Star,  col: "text-purple-500", bg: "bg-purple-50" },
            ].map(({ label, value, Icon, col, bg }) => (
              <div key={label} className={`${bg} rounded-2xl p-3 text-center`}>
                <Icon size={15} className={`${col} mx-auto mb-1`} />
                <p className="text-[10px] font-semibold text-slate-500">{label}</p>
                <p className="text-sm font-bold text-slate-700 mt-0.5">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Today's goal */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Target size={17} className="text-green-600" />
              </div>
              <div>
                <p className="font-bold text-slate-700 text-sm">Today's Goal</p>
                <p className="text-xs text-slate-400">3 hours deep focus</p>
              </div>
            </div>
            <span className="text-green-600 font-bold text-sm">2.1/3h</span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full w-[70%] bg-gradient-to-r from-green-400 to-green-500 rounded-full" />
          </div>
          <p className="text-xs text-slate-400 mt-1.5">70% complete · 54 min remaining</p>
        </div>

        {/* Start session CTA */}
        <button
          onClick={() => onNavigate("timer")}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-3xl p-5 flex items-center justify-between shadow-lg shadow-blue-200 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 bg-white/20 rounded-2xl flex items-center justify-center w-[52px] h-[52px]">
              <Play size={26} fill="white" className="text-white ml-0.5" />
            </div>
            <div className="text-left">
              <p className="font-bold text-lg leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Start Focus Session
              </p>
              <p className="text-blue-100 text-xs mt-0.5">25 min · Pomodoro Timer</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-white/70 flex-shrink-0" />
        </button>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onNavigate("challenges")}
            className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <List size={17} className="text-blue-600" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-slate-700">Daily Quests</p>
              <p className="text-xs text-green-500 font-semibold">2 / 5 done</p>
            </div>
          </button>
          <button
            onClick={() => onNavigate("rewards")}
            className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Award size={17} className="text-amber-500" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-slate-700">Badges</p>
              <p className="text-xs text-amber-500 font-semibold">4 earned</p>
            </div>
          </button>
        </div>

        {/* Extension banner */}
        <button
          onClick={onExtension}
          className="w-full bg-gradient-to-r from-slate-800 to-slate-700 text-white rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Globe size={17} className="text-white" />
          </div>
          <div className="text-left flex-1 min-w-0">
            <p className="text-sm font-bold">Chrome Extension Active</p>
            <p className="text-xs text-white/60">Blocking distractions in browser</p>
          </div>
          <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse flex-shrink-0" />
        </button>
      </div>

      <BottomNav active="home" onNavigate={onNavigate} />
    </div>
  );
}

function TimerScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);
  const total = 25 * 60;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) { clearInterval(t); setRunning(false); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const progress = 1 - seconds / total;
  const r = 100;
  const circ = 2 * Math.PI * r;
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-800 via-blue-700 to-blue-600 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/5" />
      <div className="absolute bottom-28 -left-20 w-56 h-56 rounded-full bg-white/5" />
      <div className="absolute top-1/2 right-0 w-32 h-32 rounded-full bg-green-400/10" />

      <StatusBar dark />

      <div className="flex items-center justify-between px-5 pt-1 pb-4">
        <button
          onClick={() => onNavigate("home")}
          className="w-10 h-10 bg-white/15 rounded-2xl flex items-center justify-center backdrop-blur-sm"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>
        <div className="text-center">
          <p className="text-white font-bold text-lg" style={{ fontFamily: "'Poppins', sans-serif" }}>Focus Session</p>
          <p className="text-blue-200 text-xs">Session 1 of 4</p>
        </div>
        <button className="w-10 h-10 bg-white/15 rounded-2xl flex items-center justify-center">
          <MoreHorizontal size={20} className="text-white" />
        </button>
      </div>

      <div className="mx-5 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-3 mb-6 border border-white/20">
        <BookOpen size={17} className="text-blue-200 flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-white font-semibold text-sm">Studying: Calculus II</p>
          <p className="text-blue-200 text-xs">Chapter 5 · Integration Techniques</p>
        </div>
      </div>

      {/* Circular ring timer */}
      <div className="flex items-center justify-center flex-1">
        <div className="relative w-64 h-64">
          <svg viewBox="0 0 240 240" className="w-64 h-64 -rotate-90">
            <circle cx="120" cy="120" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
            <circle
              cx="120" cy="120" r={r} fill="none" stroke="white" strokeWidth="10"
              strokeDasharray={`${circ * progress} ${circ}`}
              strokeLinecap="round"
              style={{ transition: "stroke-dasharray 0.8s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold text-white tracking-tight tabular-nums" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {mins}:{secs}
            </div>
            <div className="text-blue-200 text-sm font-medium mt-1.5">minutes left</div>
            <div className="mt-3 px-3 py-1 bg-white/20 rounded-full border border-white/20">
              <span className="text-white text-xs font-semibold">Pomodoro · Deep Focus</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-10">
        <div className="flex items-center justify-center gap-5 mb-7">
          <button
            onClick={() => { setSeconds(total); setRunning(false); }}
            className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20 active:scale-95 transition-transform"
          >
            <RotateCcw size={22} className="text-white" />
          </button>
          <button
            onClick={() => setRunning(!running)}
            className="w-[78px] h-[78px] bg-white rounded-3xl flex items-center justify-center shadow-xl shadow-blue-900/30 active:scale-95 transition-transform"
          >
            {running
              ? <Pause size={32} className="text-blue-600" />
              : <Play size={32} fill="#2563EB" className="text-blue-600 ml-1" />
            }
          </button>
          <button
            onClick={() => onNavigate("distraction")}
            className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20 active:scale-95 transition-transform"
          >
            <AlertTriangle size={22} className="text-amber-300" />
          </button>
        </div>
        <div className="flex justify-center gap-3 mb-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-2 rounded-full transition-all ${i === 0 ? "w-8 bg-white" : "w-5 bg-white/25"}`} />
          ))}
        </div>
        <p className="text-center text-blue-200 text-xs">Pomodoro 1 · Short break after this session</p>
      </div>
    </div>
  );
}

function DistractionScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="flex flex-col h-full bg-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-red-950/70 to-orange-950/50" />
      <StatusBar dark />

      <div className="flex-1 flex flex-col items-center justify-center px-6 z-10 gap-6">
        <div className="w-24 h-24 bg-red-500/20 rounded-3xl border-2 border-red-400/50 flex items-center justify-center">
          <AlertTriangle size={48} className="text-red-400" />
        </div>

        <div className="text-center">
          <p className="text-red-400 text-xs font-bold uppercase tracking-widest mb-2">Focus Interrupted</p>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Distraction Detected!
          </h2>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            You opened Instagram Reels<br />during your focus session.
          </p>
        </div>

        <div className="bg-white/8 border border-white/15 rounded-3xl p-5 w-full">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">
              📱
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm">Instagram Reels</p>
              <p className="text-slate-400 text-xs">instagram.com/reels</p>
            </div>
            <div className="px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-lg flex-shrink-0">
              <span className="text-red-400 text-[10px] font-black tracking-wide">BLOCKED</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/8 rounded-2xl p-3 text-center">
              <p className="text-2xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>3×</p>
              <p className="text-xs text-slate-400 mt-0.5">Attempts today</p>
            </div>
            <div className="bg-white/8 rounded-2xl p-3 text-center">
              <p className="text-2xl font-bold text-amber-400" style={{ fontFamily: "'Poppins', sans-serif" }}>−15</p>
              <p className="text-xs text-slate-400 mt-0.5">XP at risk</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => onNavigate("challenge")}
            className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-orange-900/30 active:scale-[0.98] transition-transform"
          >
            🧘 Take Recovery Challenge
          </button>
          <button
            onClick={() => onNavigate("timer")}
            className="w-full border border-white/20 text-white/80 rounded-2xl py-3.5 font-semibold text-sm"
          >
            Dismiss &amp; Return to Focus
          </button>
        </div>
      </div>
    </div>
  );
}

function ChallengeScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const quizOptions = [
    "To pass my upcoming midterm exam",
    "I just felt like opening Instagram",
    "My professor assigned it to me",
    "To build a strong foundation",
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-indigo-600 to-blue-600 overflow-hidden">
      <StatusBar dark />
      <div className="flex items-center px-5 pt-1 pb-4 flex-shrink-0">
        <button
          onClick={() => onNavigate("distraction")}
          className="w-10 h-10 bg-white/15 rounded-2xl flex items-center justify-center"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>
        <h2 className="text-white font-bold text-lg ml-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
          Recovery Challenge
        </h2>
      </div>

      <div className="flex gap-2 px-5 mb-6 flex-shrink-0">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${i <= step ? "bg-white" : "bg-white/25"}`} />
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {step === 0 && (
          <div className="flex flex-col items-center gap-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Box Breathing</h3>
              <p className="text-blue-200 text-sm mt-1">Calm your mind to refocus</p>
            </div>
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div
                className="w-full h-full rounded-full border-4 border-white/30 flex items-center justify-center"
                style={{ animation: "pulse 4s ease-in-out infinite" }}
              >
                <div className="w-28 h-28 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center">
                  <p className="text-white font-bold text-xl">Breathe</p>
                </div>
              </div>
            </div>
            <div className="bg-white/15 border border-white/20 rounded-2xl px-6 py-4 text-center w-full">
              <p className="text-white font-semibold text-sm">Inhale 4s · Hold 4s · Exhale 4s · Hold 4s</p>
              <p className="text-blue-200 text-xs mt-1">Repeat 3 full cycles</p>
            </div>
            <button
              onClick={() => setStep(1)}
              className="w-full bg-white text-blue-600 rounded-2xl py-4 font-bold active:scale-[0.98] transition-transform"
            >
              Done Breathing →
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div className="text-center mb-1">
              <h3 className="text-2xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Focus Check</h3>
              <p className="text-blue-200 text-sm mt-1">Reconnect with your purpose</p>
            </div>
            <div className="bg-white/15 border border-white/20 rounded-2xl p-4">
              <p className="text-white font-semibold text-center text-sm leading-snug">
                Why are you studying Calculus II today?
              </p>
            </div>
            {quizOptions.map((opt, i) => (
              <button
                key={i}
                onClick={() => setSelected(i)}
                className={`w-full rounded-2xl p-4 text-left font-medium text-sm transition-all border-2 ${
                  selected === i
                    ? "bg-white text-blue-700 border-white font-semibold"
                    : "bg-white/10 text-white border-white/20"
                }`}
              >
                {opt}
              </button>
            ))}
            {selected !== null && (
              <button
                onClick={() => setStep(2)}
                className="w-full bg-white text-blue-600 rounded-2xl py-4 font-bold active:scale-[0.98] transition-transform"
              >
                Submit Answer →
              </button>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center gap-6 pt-4">
            <div className="w-24 h-24 bg-green-400 rounded-3xl flex items-center justify-center shadow-xl shadow-green-900/30">
              <Check size={48} className="text-white" strokeWidth={3} />
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Challenge Complete!
              </h3>
              <p className="text-blue-200 mt-2 text-sm">Great job reconnecting with your goal.</p>
            </div>
            <div className="bg-white/15 border border-white/20 rounded-3xl p-6 w-full text-center">
              <p className="text-5xl font-bold text-amber-300" style={{ fontFamily: "'Poppins', sans-serif" }}>+15 XP</p>
              <p className="text-blue-200 text-sm mt-1.5">Distraction penalty reversed</p>
            </div>
            <button
              onClick={() => onNavigate("xp_reward")}
              className="w-full bg-white text-blue-600 rounded-2xl py-4 font-bold active:scale-[0.98] transition-transform"
            >
              Claim Reward 🎉
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function XPRewardScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="flex flex-col h-full items-center justify-center bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-white/10" />

      <StatusBar dark />

      <div className="flex flex-col items-center gap-5 px-5 z-10">
        <div className="text-7xl">🎉</div>
        <div className="text-center">
          <p className="text-white/80 font-semibold text-base">Session Complete!</p>
          <h2 className="text-4xl font-bold text-white mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
            You earned
          </h2>
        </div>

        <div className="bg-white rounded-3xl p-6 w-full shadow-2xl shadow-orange-900/20">
          <div className="flex items-center justify-center gap-2 mb-5">
            <Zap size={34} className="text-amber-500" fill="#F59E0B" />
            <span className="text-6xl font-bold text-amber-500" style={{ fontFamily: "'Poppins', sans-serif" }}>+50</span>
            <span className="text-2xl font-bold text-amber-400 self-end mb-2">XP</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { label: "Focus time", value: "25 min" },
              { label: "Streak",     value: "🔥 7"   },
              { label: "Total XP",   value: "2,500"  },
            ].map(({ label, value }) => (
              <div key={label} className="bg-slate-50 rounded-2xl p-3 text-center">
                <p className="text-[10px] text-slate-400 font-medium">{label}</p>
                <p className="font-bold text-slate-700 mt-0.5 text-sm">{value}</p>
              </div>
            ))}
          </div>

          <div className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-3.5 flex items-center gap-3">
            <span className="text-2xl flex-shrink-0">🛡️</span>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">New Badge Unlocked!</p>
              <p className="font-bold text-slate-700 text-sm mt-0.5">Focus Warrior</p>
            </div>
            <Star size={18} className="text-amber-500 flex-shrink-0" fill="#F59E0B" />
          </div>
        </div>

        <div className="flex gap-3 w-full">
          <button
            onClick={() => onNavigate("leaderboard")}
            className="flex-1 bg-white/20 border border-white/30 text-white rounded-2xl py-3.5 font-semibold text-sm"
          >
            View Ranks
          </button>
          <button
            onClick={() => onNavigate("timer")}
            className="flex-1 bg-white text-amber-600 rounded-2xl py-3.5 font-bold text-sm shadow-lg"
          >
            Next Session →
          </button>
        </div>
      </div>
    </div>
  );
}

function ChallengesScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="bg-white px-5 pt-1 pb-4 border-b border-slate-100 flex-shrink-0">
        <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "'Poppins', sans-serif" }}>Daily Quests</h1>
        <p className="text-sm text-slate-400 mt-0.5">Sunday, June 29 · 2 / 5 complete</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-20 space-y-3">
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-3xl p-5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest">XP Available Today</p>
              <p className="text-4xl font-bold text-white mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>315</p>
              <p className="text-blue-200 text-sm">total XP</p>
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-xs">Earned so far</p>
              <p className="text-3xl font-bold text-white mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>175</p>
              <p className="text-blue-200 text-sm">XP collected</p>
            </div>
          </div>
          <div className="mt-4 h-2.5 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full w-[55%] bg-white rounded-full" />
          </div>
          <p className="text-blue-100 text-xs mt-1.5">55% of daily goal reached</p>
        </div>

        <h3 className="font-bold text-slate-500 text-[10px] uppercase tracking-widest px-1">Challenges</h3>

        {dailyChallenges.map((c) => (
          <div
            key={c.id}
            className={`bg-white rounded-2xl p-4 border flex items-start gap-3 ${
              c.done ? "border-green-200 bg-green-50/50" : "border-slate-100"
            }`}
          >
            <span className="text-2xl flex-shrink-0">{c.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={`font-bold text-sm ${c.done ? "text-green-700 line-through decoration-green-400" : "text-slate-700"}`}>
                  {c.title}
                </p>
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0 ${
                  c.done ? "bg-green-100 text-green-600" : "bg-amber-50 text-amber-600"
                }`}>
                  <Zap size={10} />
                  +{c.xp}
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{c.desc}</p>
              {!c.done && c.progress !== undefined && c.total !== undefined && (
                <div className="mt-2">
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${(c.progress / c.total) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{c.progress} / {c.total} complete</p>
                </div>
              )}
            </div>
            {c.done && (
              <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Check size={14} className="text-white" strokeWidth={3} />
              </div>
            )}
          </div>
        ))}
      </div>

      <BottomNav active="challenges" onNavigate={onNavigate} />
    </div>
  );
}

function LeaderboardScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [tab, setTab] = useState<"weekly" | "monthly">("weekly");
  const podiumColors = ["#FFD700", "#C0C0C0", "#CD7F32"];
  const podiumHeights = [80, 64, 52];
  const podiumOrder = [leaderboardData[1], leaderboardData[0], leaderboardData[2]];
  const podiumRanks = [2, 1, 3];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 px-5 pt-1 pb-5 flex-shrink-0">
        <h1 className="text-xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Leaderboard</h1>
        <div className="flex bg-white/15 rounded-xl p-1 mt-3">
          {(["weekly", "monthly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                tab === t ? "bg-white text-blue-600" : "text-white/70"
              }`}
            >
              {t === "weekly" ? "This Week" : "This Month"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">
        {/* Podium */}
        <div className="bg-gradient-to-b from-blue-500 to-slate-50 pt-5 pb-6 px-6">
          <div className="flex items-end justify-center gap-4">
            {podiumOrder.map((p, displayIdx) => {
              const rank = podiumRanks[displayIdx];
              const color = podiumColors[rank - 1];
              const height = podiumHeights[rank - 1];
              return (
                <div key={p.rank} className="flex flex-col items-center gap-2">
                  <div
                    className="w-12 h-12 rounded-full border-[3px] flex items-center justify-center text-white text-sm font-bold shadow-lg"
                    style={{ background: `${color}55`, borderColor: color }}
                  >
                    {p.avatar}
                  </div>
                  <p className="text-white text-xs font-bold text-center max-w-[56px] truncate">
                    {p.name.split(" ")[0]}
                  </p>
                  <div
                    className="w-16 flex items-start justify-center pt-2 text-white font-black text-xl rounded-t-xl"
                    style={{ height, background: `linear-gradient(to bottom, ${color}dd, ${color}88)` }}
                  >
                    {rank}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-4 -mt-1 space-y-2">
          {leaderboardData.map((user) => (
            <div
              key={user.rank}
              className={`flex items-center gap-3 p-3 rounded-2xl border ${
                user.isYou
                  ? "bg-blue-50 border-blue-200 shadow-sm"
                  : "bg-white border-slate-100"
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                user.rank <= 3 ? "bg-amber-50" : "bg-slate-50 text-slate-500"
              }`}>
                {user.rank <= 3 ? ["🥇", "🥈", "🥉"][user.rank - 1] : `#${user.rank}`}
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-bold text-sm ${user.isYou ? "text-blue-700" : "text-slate-700"}`}>
                  {user.name}{user.isYou && " · You"}
                </p>
                <p className="text-xs text-slate-400">{user.college}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <Zap size={12} className="text-amber-500" />
                  <span className="font-bold text-sm text-slate-700">{user.xp.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 justify-end mt-0.5">
                  <Flame size={11} className="text-orange-400" />
                  <span className="text-xs text-slate-400">{user.streak}d streak</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav active="leaderboard" onNavigate={onNavigate} />
    </div>
  );
}

function AnalyticsScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="bg-white px-5 pt-1 pb-4 border-b border-slate-100 flex-shrink-0">
        <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "'Poppins', sans-serif" }}>Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">Week of June 23–29, 2025</p>
      </div>

      <div className="flex-1 overflow-y-auto pb-20 px-4 py-4 space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Total Hours",  value: "27.5h",  Icon: Clock,  col: "text-blue-600",   bg: "bg-blue-50"   },
            { label: "Best Streak",  value: "7 days", Icon: Flame,  col: "text-orange-500", bg: "bg-orange-50" },
            { label: "Avg Session",  value: "28 min", Icon: Timer,  col: "text-green-600",  bg: "bg-green-50"  },
          ].map(({ label, value, Icon, col, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-3`}>
              <Icon size={18} className={col} />
              <p className="text-lg font-bold text-slate-700 mt-1.5 leading-none" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {value}
              </p>
              <p className="text-[10px] text-slate-500 mt-1 font-medium">{label}</p>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-slate-700">Weekly Focus Hours</h3>
              <p className="text-xs text-green-500 font-semibold mt-0.5">↑ 23% from last week</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-600" />
              <span className="text-xs text-slate-400">Hours</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={weeklyData} barCategoryGap="40%">
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12 }}
                cursor={{ fill: "rgba(37,99,235,0.05)", radius: 4 }}
              />
              <Bar dataKey="hours" fill="#2563EB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distraction breakdown */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4">Distraction Attempts Blocked</h3>
          {[
            { app: "Instagram Reels", count: 14, pct: 70, color: "#E1306C" },
            { app: "YouTube Shorts",  count: 8,  pct: 40, color: "#FF0000" },
            { app: "TikTok",          count: 5,  pct: 25, color: "#69C9D0" },
            { app: "Twitter / X",     count: 3,  pct: 15, color: "#1DA1F2" },
          ].map(({ app, count, pct, color }) => (
            <div key={app} className="mb-3 last:mb-0">
              <div className="flex justify-between items-center mb-1.5">
                <p className="text-sm font-semibold text-slate-600">{app}</p>
                <span className="text-xs font-bold text-slate-500">{count} blocked</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          ))}
        </div>

        {/* Focus score trend */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-bold text-slate-700">Focus Score Trend</h3>
            <span className="text-green-500 font-bold text-sm bg-green-50 px-2 py-0.5 rounded-full">↑ +12 pts</span>
          </div>
          <p className="text-xs text-slate-400 mb-4">7-day rolling average</p>
          <div className="flex items-end justify-between gap-1.5 h-20">
            {[68, 72, 70, 78, 80, 83, 85].map((val, i) => (
              <div key={i} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className="w-full rounded-t-md"
                  style={{
                    height: `${(val / 100) * 72}px`,
                    background: i === 6
                      ? "linear-gradient(to top, #2563EB, #60a5fa)"
                      : "linear-gradient(to top, #dbeafe, #93c5fd)",
                  }}
                />
                <span className="text-[10px] text-slate-400">{["M","T","W","T","F","S","S"][i]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomNav active="analytics" onNavigate={onNavigate} />
    </div>
  );
}

function RewardsScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-5 pt-1 pb-6 flex-shrink-0">
        <h1 className="text-xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Rewards</h1>
        <div className="grid grid-cols-2 gap-3 mt-3">
          {[
            { label: "Total XP", value: "2,500", Icon: Zap   },
            { label: "Badges",   value: "4 / 8", Icon: Award },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="bg-white/20 rounded-2xl p-3">
              <p className="text-white/80 text-xs font-medium">{label}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <Icon size={16} className="text-white" />
                <span className="text-white font-bold text-xl" style={{ fontFamily: "'Poppins', sans-serif" }}>{value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20 px-4 py-4 space-y-4">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-amber-100">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl flex-shrink-0">👑</span>
            <div>
              <p className="font-bold text-slate-700 text-sm">Next: XP King</p>
              <p className="text-xs text-slate-400">7,500 more XP needed</p>
            </div>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full w-1/4 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full" />
          </div>
          <p className="text-xs text-slate-400 mt-1.5">2,500 / 10,000 XP</p>
        </div>

        <h3 className="font-bold text-slate-500 text-[10px] uppercase tracking-widest px-1">Your Badges</h3>

        <div className="grid grid-cols-2 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`bg-white rounded-2xl p-4 border flex flex-col items-center gap-2 text-center transition-opacity ${
                badge.unlocked ? "border-amber-200 shadow-sm" : "border-slate-100 opacity-55"
              }`}
            >
              <div className={`relative text-3xl ${!badge.unlocked ? "grayscale" : ""}`}>
                {badge.icon}
                {badge.unlocked && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <Check size={9} className="text-white" strokeWidth={3.5} />
                  </div>
                )}
              </div>
              <p className={`font-bold text-xs ${badge.unlocked ? "text-slate-700" : "text-slate-400"}`}>
                {badge.name}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight">{badge.desc}</p>
              {!badge.unlocked && (
                <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center">
                  <Lock size={11} className="text-slate-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="bg-gradient-to-br from-blue-700 to-indigo-600 px-5 pt-1 pb-16 flex-shrink-0">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Profile</h1>
          <button
            onClick={() => onNavigate("settings")}
            className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center"
          >
            <Settings size={17} className="text-white" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20 -mt-10 space-y-3 px-4">
        <div className="bg-white rounded-3xl shadow-lg shadow-blue-100/50 p-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
              <span className="text-white text-2xl font-bold">JS</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-slate-800" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Jordan Smith
              </h2>
              <p className="text-slate-400 text-sm">jordan@nyu.edu</p>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-5 h-5 bg-amber-100 rounded flex items-center justify-center">
                  <Star size={12} className="text-amber-500" fill="#F59E0B" />
                </div>
                <span className="text-xs font-bold text-amber-600">Level 12 · Scholar</span>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
            {[
              { label: "Sessions",     value: "142" },
              { label: "Total Hours",  value: "87h" },
              { label: "Best Streak",  value: "21d" },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <p className="text-xl font-bold text-slate-700" style={{ fontFamily: "'Poppins', sans-serif" }}>{value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-2">
            <p className="font-bold text-slate-700 text-sm">Level 12 → Level 13</p>
            <span className="text-xs font-semibold text-blue-600">2,500 / 3,000 XP</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full" style={{ width: "83%" }} />
          </div>
          <p className="text-xs text-slate-400 mt-1.5">500 XP to next level</p>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-3">
            <p className="font-bold text-slate-700 text-sm">Recent Badges</p>
            <button onClick={() => onNavigate("rewards")} className="text-xs text-blue-600 font-semibold">View all</button>
          </div>
          <div className="flex gap-3">
            {badges.filter((b) => b.unlocked).slice(0, 4).map((b) => (
              <div key={b.id} className="flex flex-col items-center gap-1.5">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl border border-amber-100">
                  {b.icon}
                </div>
                <p className="text-[10px] text-slate-400 text-center w-12 truncate">{b.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-100 rounded-2xl flex items-center justify-center flex-shrink-0">
              <BookOpen size={18} className="text-violet-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-700 text-sm">New York University</p>
              <p className="text-xs text-slate-400">Computer Science · Junior</p>
            </div>
            <button className="text-xs text-blue-600 font-semibold flex-shrink-0">Edit</button>
          </div>
        </div>
      </div>

      <BottomNav active="profile" onNavigate={onNavigate} />
    </div>
  );
}

function SettingsScreen({ onNavigate, onExtension }: { onNavigate: (s: Screen) => void; onExtension?: () => void }) {
  const [notifs,   setNotifs]   = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [blocking, setBlocking] = useState(true);
  const [sounds,   setSounds]   = useState(true);

  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={`w-11 h-6 rounded-full transition-all relative flex-shrink-0 ${value ? "bg-blue-600" : "bg-slate-200"}`}
    >
      <div
        className="w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all"
        style={{ left: value ? "calc(100% - 22px)" : "2px" }}
      />
    </button>
  );

  type RowProps = { icon: React.ReactNode; bg: string; label: string; right: React.ReactNode };
  const Row = ({ icon, bg, label, right }: RowProps) => (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-50 last:border-0">
      <div className={`w-8 h-8 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>{icon}</div>
      <span className="flex-1 text-sm font-semibold text-slate-700 min-w-0">{label}</span>
      {right}
    </div>
  );

  type SectionProps = { title: string; children: React.ReactNode };
  const Section = ({ title, children }: SectionProps) => (
    <div className="mb-5">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 mb-2">{title}</h3>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">{children}</div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <StatusBar />
      <div className="flex items-center px-5 pt-1 pb-4 bg-white border-b border-slate-100 flex-shrink-0">
        <button
          onClick={() => onNavigate("profile")}
          className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center mr-3"
        >
          <ArrowLeft size={18} className="text-slate-600" />
        </button>
        <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "'Poppins', sans-serif" }}>Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <Section title="Notifications">
          <Row icon={<Bell size={16} className="text-blue-600" />}    bg="bg-blue-50"    label="Push Notifications" right={<Toggle value={notifs}   onChange={() => setNotifs(!notifs)} />} />
          <Row icon={<Volume2 size={16} className="text-purple-600" />} bg="bg-purple-50" label="Sound Effects"      right={<Toggle value={sounds}   onChange={() => setSounds(!sounds)} />} />
        </Section>

        <Section title="Focus Mode">
          <Row icon={<Shield size={16} className="text-green-600" />} bg="bg-green-50" label="Block Distractions"
            right={<Toggle value={blocking} onChange={() => setBlocking(!blocking)} />} />
          <Row icon={<Timer size={16} className="text-blue-600" />}   bg="bg-blue-50"  label="Default Session Length"
            right={<span className="text-sm text-slate-400 font-semibold flex items-center gap-0.5">25 min<ChevronRight size={14} /></span>} />
          <Row icon={<Coffee size={16} className="text-orange-500" />} bg="bg-orange-50" label="Break Duration"
            right={<span className="text-sm text-slate-400 font-semibold flex items-center gap-0.5">5 min<ChevronRight size={14} /></span>} />
        </Section>

        <Section title="Appearance">
          <Row icon={<Moon size={16} className="text-indigo-600" />} bg="bg-indigo-50" label="Dark Mode"
            right={<Toggle value={darkMode} onChange={() => setDarkMode(!darkMode)} />} />
        </Section>

        <Section title="Chrome Extension">
          <Row icon={<Globe size={16} className="text-slate-500" />} bg="bg-slate-100" label="Extension Status"
            right={<span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Active</span>} />
          <Row icon={<Zap size={16} className="text-blue-600" />} bg="bg-blue-50" label="View Extension Popup"
            right={<ChevronRight size={16} className="text-slate-300" />} />
        </Section>

        <Section title="Account">
          <Row icon={<User size={16} className="text-slate-500" />}   bg="bg-slate-100" label="Edit Profile"       right={<ChevronRight size={16} className="text-slate-300" />} />
          <Row icon={<Shield size={16} className="text-slate-500" />} bg="bg-slate-100" label="Privacy Settings"   right={<ChevronRight size={16} className="text-slate-300" />} />
          <Row icon={<LogOut size={16} className="text-red-500" />}   bg="bg-red-50"    label="Sign Out"           right={<ChevronRight size={16} className="text-slate-300" />} />
        </Section>
      </div>
    </div>
  );
}

function ExtensionPopup({ onClose }: { onClose: () => void }) {
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(18 * 60 + 34);
  const [activeTab, setActiveTab] = useState<"overview" | "blocklist">("overview");

  // Blocked URL list — each entry has the domain and an enabled toggle
  const [blockedSites, setBlockedSites] = useState<{ id: number; domain: string; enabled: boolean }[]>([
    { id: 1, domain: "instagram.com",     enabled: true  },
    { id: 2, domain: "youtube.com/shorts", enabled: true  },
    { id: 3, domain: "tiktok.com",        enabled: true  },
    { id: 4, domain: "twitter.com",       enabled: false },
    { id: 5, domain: "reddit.com",        enabled: false },
  ]);
  const [inputVal, setInputVal]   = useState("");
  const [inputErr, setInputErr]   = useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  const prog = 1 - seconds / (25 * 60);

  // Normalise and validate a URL / domain the user typed
  function normaliseDomain(raw: string): string | null {
    let s = raw.trim().toLowerCase();
    if (!s) return null;
    // strip protocol
    s = s.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
    // strip trailing slash
    s = s.replace(/\/+$/, "");
    // very basic check: must contain a dot
    if (!s.includes(".") || s.startsWith(".") || s.endsWith(".")) return null;
    return s;
  }

  function addSite() {
    const domain = normaliseDomain(inputVal);
    if (!domain) {
      setInputErr("Enter a valid domain, e.g. twitter.com");
      return;
    }
    if (blockedSites.some((s) => s.domain === domain)) {
      setInputErr("Already in your block list");
      return;
    }
    setBlockedSites((prev) => [...prev, { id: Date.now(), domain, enabled: true }]);
    setInputVal("");
    setInputErr("");
  }

  function removeSite(id: number) {
    setBlockedSites((prev) => prev.filter((s) => s.id !== id));
  }

  function toggleSite(id: number) {
    setBlockedSites((prev) => prev.map((s) => s.id === id ? { ...s, enabled: !s.enabled } : s));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") addSite();
    if (inputErr) setInputErr("");
  }

  const enabledCount = blockedSites.filter((s) => s.enabled).length;

  // Pick a deterministic accent color per domain initial
  const avatarColors = ["bg-red-400", "bg-purple-400", "bg-orange-400", "bg-pink-400", "bg-indigo-400", "bg-cyan-500", "bg-rose-400", "bg-teal-500"];
  function domainColor(domain: string) {
    const idx = domain.charCodeAt(0) % avatarColors.length;
    return avatarColors[idx];
  }

  return (
    <div
      className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[300px] overflow-hidden flex flex-col"
        style={{ maxHeight: "90%" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-500 p-4 pb-4 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <Brain size={16} className="text-blue-600" />
              </div>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>FocusQuest</span>
            </div>
            <button onClick={onClose} className="w-7 h-7 bg-white/20 rounded-xl flex items-center justify-center">
              <X size={14} className="text-white" />
            </button>
          </div>
          <div className="text-center">
            <p className="text-blue-100 text-xs font-semibold uppercase tracking-wide">
              {running ? "Focus Session Active" : "Session Paused"}
            </p>
            <p className="text-5xl font-bold text-white mt-1.5 tabular-nums" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {mins}:{secs}
            </p>
            <p className="text-blue-200 text-xs mt-0.5">remaining in session</p>
          </div>
          <div className="mt-3 h-1.5 bg-white/25 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${prog * 100}%` }} />
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex bg-slate-50 border-b border-slate-100 flex-shrink-0">
          {(["overview", "blocklist"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-xs font-bold transition-all border-b-2 ${
                activeTab === tab
                  ? "text-blue-600 border-blue-600 bg-white"
                  : "text-slate-400 border-transparent"
              }`}
            >
              {tab === "overview" ? "Overview" : (
                <span className="flex items-center justify-center gap-1.5">
                  Block List
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                    activeTab === "blocklist" ? "bg-blue-100 text-blue-600" : "bg-slate-200 text-slate-500"
                  }`}>
                    {enabledCount}
                  </span>
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Overview tab ── */}
        {activeTab === "overview" && (
          <div className="overflow-y-auto flex-1">
            {/* Current site */}
            <div className="p-4 border-b border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Current Website</p>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Globe size={17} className="text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-700">khanacademy.org</p>
                  <p className="text-xs text-green-500 font-medium">✓ Allowed · Study site</p>
                </div>
              </div>
            </div>

            {/* Blocked sites — live from block list */}
            <div className="p-4 border-b border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Blocked Sites</p>
                <button
                  onClick={() => setActiveTab("blocklist")}
                  className="text-[10px] font-bold text-blue-500 hover:text-blue-600"
                >
                  Manage →
                </button>
              </div>

              {blockedSites.filter((s) => s.enabled).length === 0 ? (
                <div className="flex items-center gap-2.5 py-1">
                  <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield size={15} className="text-slate-300" />
                  </div>
                  <p className="text-xs text-slate-400">No sites blocked yet. <button onClick={() => setActiveTab("blocklist")} className="text-blue-500 font-semibold">Add some →</button></p>
                </div>
              ) : (
                <div className="space-y-2">
                  {blockedSites.filter((s) => s.enabled).map((site) => (
                    <div key={site.id} className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 ${domainColor(site.domain)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white text-[10px] font-black uppercase">{site.domain.charAt(0)}</span>
                      </div>
                      <p className="flex-1 text-xs font-semibold text-slate-600 truncate min-w-0">{site.domain}</p>
                      <div className="px-1.5 py-0.5 bg-red-50 border border-red-100 rounded-lg flex-shrink-0">
                        <span className="text-[9px] font-black text-red-500 tracking-wide">BLOCKED</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Blocked",  value: String(enabledCount) },
                  { label: "Focus %",  value: "91%"                },
                  { label: "XP Today", value: "+175"               },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="font-bold text-sm text-slate-700" style={{ fontFamily: "'Poppins', sans-serif" }}>{value}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Start / Stop */}
            <div className="p-4">
              <button
                onClick={() => setRunning(!running)}
                className={`w-full rounded-2xl py-3 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                  running
                    ? "bg-red-50 text-red-500 border border-red-200"
                    : "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-200"
                }`}
              >
                {running
                  ? <><Pause size={16} /> Stop Focus Session</>
                  : <><Play size={16} className="ml-0.5" /> Start Focus Session</>
                }
              </button>
            </div>
          </div>
        )}

        {/* ── Block List tab ── */}
        {activeTab === "blocklist" && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Add URL input */}
            <div className="p-4 border-b border-slate-100 flex-shrink-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Add URL to Block</p>
              <div className={`flex items-center gap-2 bg-slate-50 rounded-2xl px-3 py-2.5 border transition-colors ${
                inputErr ? "border-red-300 bg-red-50" : "border-slate-200 focus-within:border-blue-400 focus-within:bg-white"
              }`}>
                <Globe size={14} className={inputErr ? "text-red-400" : "text-slate-400"} />
                <input
                  ref={inputRef}
                  value={inputVal}
                  onChange={(e) => { setInputVal(e.target.value); setInputErr(""); }}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. twitter.com"
                  className="flex-1 bg-transparent text-xs outline-none text-slate-700 placeholder-slate-300 min-w-0"
                />
                <button
                  onClick={addSite}
                  className="w-7 h-7 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 active:scale-90 transition-transform shadow-sm shadow-blue-200"
                >
                  <Plus size={14} className="text-white" />
                </button>
              </div>
              {inputErr && (
                <p className="text-[10px] text-red-500 font-semibold mt-1.5 pl-1">{inputErr}</p>
              )}
              <p className="text-[10px] text-slate-400 mt-1.5 pl-1">
                Press <kbd className="bg-slate-100 border border-slate-200 rounded px-1 py-0.5 font-mono">Enter</kbd> or tap + to add
              </p>
            </div>

            {/* Status banner when running */}
            {running && (
              <div className="mx-4 mt-3 flex-shrink-0 bg-green-50 border border-green-200 rounded-2xl px-3 py-2 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0" />
                <p className="text-[10px] font-bold text-green-700">
                  {enabledCount} site{enabledCount !== 1 ? "s" : ""} actively blocked during this session
                </p>
              </div>
            )}

            {/* Blocked sites list */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
              {blockedSites.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
                    <Shield size={22} className="text-slate-300" />
                  </div>
                  <p className="text-xs font-semibold text-slate-400">No sites blocked yet</p>
                  <p className="text-[10px] text-slate-300 mt-1">Add a URL above to start blocking</p>
                </div>
              )}

              {blockedSites.map((site) => (
                <div
                  key={site.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-2xl border transition-all ${
                    site.enabled
                      ? "bg-white border-slate-200 shadow-sm"
                      : "bg-slate-50 border-slate-100 opacity-60"
                  }`}
                >
                  {/* Domain avatar */}
                  <div className={`w-8 h-8 ${domainColor(site.domain)} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <span className="text-white text-xs font-black uppercase">
                      {site.domain.charAt(0)}
                    </span>
                  </div>

                  {/* Domain name */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-700 truncate">{site.domain}</p>
                    <p className={`text-[10px] font-medium ${site.enabled ? "text-red-500" : "text-slate-400"}`}>
                      {site.enabled ? "🚫 Will be blocked" : "Disabled"}
                    </p>
                  </div>

                  {/* Toggle */}
                  <button
                    onClick={() => toggleSite(site.id)}
                    className={`w-9 h-5 rounded-full relative transition-all flex-shrink-0 ${
                      site.enabled ? "bg-blue-600" : "bg-slate-200"
                    }`}
                  >
                    <div
                      className="w-4 h-4 bg-white rounded-full absolute top-0.5 shadow-sm transition-all"
                      style={{ left: site.enabled ? "calc(100% - 18px)" : "2px" }}
                    />
                  </button>

                  {/* Remove */}
                  <button
                    onClick={() => removeSite(site.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-xl text-slate-300 hover:text-red-400 hover:bg-red-50 transition-all flex-shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            {/* Bottom action */}
            <div className="p-4 border-t border-slate-100 flex-shrink-0">
              <button
                onClick={() => setRunning(!running)}
                className={`w-full rounded-2xl py-3 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                  running
                    ? "bg-red-50 text-red-500 border border-red-200"
                    : "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-200"
                }`}
              >
                {running
                  ? <><Pause size={16} /> Stop Focus Session</>
                  : <><Play size={16} className="ml-0.5" /> Start &amp; Block {enabledCount} Sites</>
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [showExt, setShowExt] = useState(false);

  const navigate = useCallback((s: Screen) => setScreen(s), []);
  const openExt  = useCallback(() => setShowExt(true),      []);
  const closeExt = useCallback(() => setShowExt(false),     []);

  const renderScreen = () => {
    switch (screen) {
      case "splash":      return <SplashScreen    onNext={() => setScreen("login")} />;
      case "login":       return <LoginScreen     onNext={() => setScreen("home")} />;
      case "home":        return <HomeScreen      onNavigate={navigate} onExtension={openExt} />;
      case "timer":       return <TimerScreen     onNavigate={navigate} />;
      case "distraction": return <DistractionScreen onNavigate={navigate} />;
      case "challenge":   return <ChallengeScreen  onNavigate={navigate} />;
      case "xp_reward":   return <XPRewardScreen   onNavigate={navigate} />;
      case "challenges":  return <ChallengesScreen onNavigate={navigate} />;
      case "leaderboard": return <LeaderboardScreen onNavigate={navigate} />;
      case "analytics":   return <AnalyticsScreen  onNavigate={navigate} />;
      case "rewards":     return <RewardsScreen    onNavigate={navigate} />;
      case "profile":     return <ProfileScreen    onNavigate={navigate} />;
      case "settings":    return <SettingsScreen   onNavigate={navigate} onExtension={openExt} />;
      default:            return <HomeScreen       onNavigate={navigate} onExtension={openExt} />;
    }
  };

  const navItems: { id: Screen; label: string }[] = [
    { id: "splash",      label: "Splash"       },
    { id: "login",       label: "Login"        },
    { id: "home",        label: "Dashboard"    },
    { id: "timer",       label: "Focus Timer"  },
    { id: "distraction", label: "Distraction"  },
    { id: "challenge",   label: "Challenge"    },
    { id: "xp_reward",   label: "XP Reward"    },
    { id: "challenges",  label: "Daily Quests" },
    { id: "leaderboard", label: "Leaderboard"  },
    { id: "analytics",   label: "Analytics"    },
    { id: "rewards",     label: "Badges"       },
    { id: "profile",     label: "Profile"      },
    { id: "settings",    label: "Settings"     },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 md:p-8"
      style={{
        background: "linear-gradient(135deg, #e0e7ff 0%, #dbeafe 50%, #dcfce7 100%)",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Screen selector sidebar */}
      <div className="hidden lg:flex flex-col gap-2 mr-8 self-start sticky top-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white/60" style={{ minWidth: 160 }}>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Screens</p>
          <div className="flex flex-col gap-0.5">
            {navItems.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setScreen(id)}
                className={`text-left text-xs px-2.5 py-1.5 rounded-xl font-semibold transition-all ${
                  screen === id
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
            <div className="h-px bg-slate-100 my-1" />
            <button
              onClick={openExt}
              className="text-left text-xs px-2.5 py-1.5 rounded-xl font-semibold transition-all text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            >
              Chrome Extension
            </button>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-3 shadow-sm border border-white/60">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Flow</p>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Splash → Login → Dashboard → Timer → Distraction → Challenge → XP Reward → Leaderboard
          </p>
        </div>
      </div>

      {/* Phone frame */}
      <div className="relative flex-shrink-0">
        {/* Outer shell */}
        <div
          className="relative bg-slate-900 rounded-[52px] shadow-2xl shadow-slate-500/30"
          style={{ width: 390, height: 844, padding: 11 }}
        >
          {/* Side buttons */}
          <div className="absolute left-[-3px] top-32 w-[3px] h-8 bg-slate-700 rounded-l-full" />
          <div className="absolute left-[-3px] top-44 w-[3px] h-12 bg-slate-700 rounded-l-full" />
          <div className="absolute left-[-3px] top-60 w-[3px] h-12 bg-slate-700 rounded-l-full" />
          <div className="absolute right-[-3px] top-40 w-[3px] h-16 bg-slate-700 rounded-r-full" />

          {/* Inner bezel */}
          <div className="w-full h-full bg-black rounded-[42px] overflow-hidden relative">
            {/* Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
              <div className="bg-black w-36 h-8 rounded-b-3xl flex items-center justify-center gap-3 pt-1">
                <div className="w-2.5 h-2.5 bg-slate-800 rounded-full border border-slate-700" />
                <div className="w-4 h-1 bg-slate-800 rounded-full" />
              </div>
            </div>
            {/* Screen */}
            <div className="w-full h-full bg-white overflow-hidden relative">
              {renderScreen()}
              {showExt && <ExtensionPopup onClose={closeExt} />}
            </div>
          </div>

          {/* Home indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-600 rounded-full" />
        </div>

        {/* Reflection shine */}
        <div
          className="absolute top-4 left-4 right-4 h-32 rounded-t-[48px] pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.08), transparent)" }}
        />
      </div>
    </div>
  );
}
