"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Volume2, VolumeX, Mic, MicOff, Sparkles, Star, Play, Trophy, UserRound, RotateCcw } from "lucide-react";
import { getPublishedGames, type GameMetadata } from "@/config/gamesRegistry";
import {
  useGameStore,
  type AgeGroup,
  loadStudentLocal,
  loadGuestProgressLocal,
  type GuestProgressMap,
} from "@/store/useGameStore";
import { speakText, stopSpeaking } from "@/components/game-shell/VoicePrompt";
import { StudentPickerModal } from "@/components/StudentPickerModal";
import { VoicePickerButton } from "@/components/VoicePickerButton";
import { sfx } from "@/lib/soundEffects";
import type { StudentProfile } from "@/types/student";

type FilterOption = "All" | AgeGroup;

const FILTER_PILLS: { label: FilterOption; emoji: string; color: string }[] = [
  { label: "All", emoji: "🌈", color: "bg-sky-500 border-sky-300 text-white" },
  { label: "KG", emoji: "🧸", color: "bg-pink-500 border-pink-300 text-white" },
  { label: "Std 1", emoji: "🚀", color: "bg-violet-500 border-violet-300 text-white" },
  { label: "Std 2", emoji: "🌟", color: "bg-emerald-500 border-emerald-300 text-white" },
  { label: "Std 3", emoji: "🍕", color: "bg-amber-500 border-amber-300 text-white" },
  { label: "Std 4", emoji: "🪐", color: "bg-indigo-500 border-indigo-300 text-white" },
  { label: "Std 5", emoji: "🔬", color: "bg-teal-500 border-teal-300 text-white" },
];

export default function GameLobbyPage() {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>("All");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [guestProgress, setGuestProgress] = useState<GuestProgressMap>({});

  const isMuted = useGameStore((s) => s.isVoiceMuted);
  const isSfxMuted = useGameStore((s) => s.isSfxMuted);
  const isVoiceMuted = useGameStore((s) => s.isVoiceMuted);
  const toggleSfxMute = useGameStore((s) => s.toggleSfxMute);
  const toggleVoiceMute = useGameStore((s) => s.toggleVoiceMute);
  const hydrateAudioPrefs = useGameStore((s) => s.hydrateAudioPrefs);
  const stars = useGameStore((s) => s.stars);
  const activeStudent = useGameStore((s) => s.activeStudent);
  const setActiveStudent = useGameStore((s) => s.setActiveStudent);
  const refreshActiveStudent = useGameStore((s) => s.refreshActiveStudent);
  const resetGameProgress = useGameStore((s) => s.resetGameProgress);

  const handleResetGame = async (game: GameMetadata) => {
    const ok = window.confirm(
      `Reset progress for ${game.title}? This will restart it from Round 1.`
    );
    if (!ok) return;
    sfx.unlock();
    sfx.playReturn();
    await resetGameProgress(game.slug);
    setGuestProgress(loadGuestProgressLocal());
  };

  // Hydrate saved student (and sync latest progress from MongoDB), or pop up picker
  useEffect(() => {
    hydrateAudioPrefs();
    setGuestProgress(loadGuestProgressLocal());
    const cached = loadStudentLocal();
    if (cached) {
      setActiveStudent(cached);
      refreshActiveStudent();
    } else {
      setPickerOpen(true);
    }
  }, [hydrateAudioPrefs, setActiveStudent, refreshActiveStudent]);

  const handleSelectStudent = (student: StudentProfile) => {
    setActiveStudent(student);
    setSelectedFilter(student.grade);
    setPickerOpen(false);
    speakText(`Welcome, ${student.name}!`, isMuted);
  };

  const publishedGames = useMemo(() => getPublishedGames(), []);

  // Helper to get saved progress for any game (MongoDB student or guest localStorage)
  const progressMap = useMemo<GuestProgressMap>(() => {
    if (activeStudent?.gamesPlayed) {
      return activeStudent.gamesPlayed;
    }
    return guestProgress;
  }, [activeStudent, guestProgress]);

  // Most recently played game for one-tap "Continue Playing" banner
  const lastPlayedGame = useMemo(() => {
    let best: { game: GameMetadata; rounds: number; stars: number; lastPlayedAt: string } | null = null;
    for (const game of publishedGames) {
      const entry = progressMap[game.slug];
      if (!entry || entry.rounds <= 0) continue;
      if (!best || entry.lastPlayedAt > best.lastPlayedAt) {
        best = {
          game,
          rounds: entry.rounds,
          stars: entry.stars,
          lastPlayedAt: entry.lastPlayedAt,
        };
      }
    }
    return best;
  }, [publishedGames, progressMap]);

  const filteredGames = useMemo(() => {
    if (selectedFilter === "All") return publishedGames;
    return publishedGames.filter((game) =>
      game.ageGroup.includes(selectedFilter)
    );
  }, [publishedGames, selectedFilter]);

  const handleFilterSelect = (filter: FilterOption) => {
    sfx.unlock();
    sfx.playPop();
    setSelectedFilter(filter);
    const spoken =
      filter === "All" ? "Showing all games!" : `Showing games for ${filter}`;
    speakText(spoken, isMuted);
  };

  const handleNarrateCard = (
    e: React.MouseEvent | React.FocusEvent,
    game: GameMetadata
  ) => {
    e.stopPropagation();
    sfx.unlock();
    speakText(game.voiceSummary, isMuted);
  };

  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50 px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Top Lobby Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="animate-float-slow flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-4xl shadow-lg border-4 border-white">
              🎮
            </div>
            <div>
              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
                WonderPlay 3D
              </h1>
              <p className="text-base sm:text-lg font-bold text-sky-800">
                CBSE Learning Games • KG to Std 5
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Active Student / Switch Player Button */}
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                sfx.playPop();
                setPickerOpen(true);
              }}
              className="flex items-center gap-2 rounded-full bg-white hover:bg-amber-50 px-4 py-2.5 text-slate-800 font-black shadow-md border-2 border-sky-200 active:scale-95 transition-all cursor-pointer"
            >
              {activeStudent ? (
                <>
                  <span className="text-2xl">{activeStudent.avatarEmoji}</span>
                  <span className="text-base">{activeStudent.name}</span>
                  <span className="rounded-full bg-sky-100 text-sky-800 px-2 py-0.5 text-xs">
                    {activeStudent.grade}
                  </span>
                </>
              ) : (
                <>
                  <UserRound className="w-5 h-5 text-sky-600" />
                  <span className="text-base">Pick Student</span>
                </>
              )}
            </button>

            {/* Progress Dashboard Link */}
            <Link
              href="/progress"
              onClick={() => sfx.playPop()}
              aria-label="View student progress"
              className="flex items-center gap-1.5 rounded-full bg-indigo-500 hover:bg-indigo-600 px-4 py-3 text-white font-extrabold shadow-md border-2 border-indigo-300 active:scale-95 transition-all"
            >
              <Trophy className="w-5 h-5" />
              <span className="hidden sm:inline">Progress</span>
            </Link>

            {/* Session Star Counter */}
            <div className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-amber-950 font-black shadow-md border-2 border-amber-200">
              <Star className="w-6 h-6 fill-white text-white" />
              <span className="text-xl">{stars}</span>
            </div>

            {/* Free Voice Picker */}
            <VoicePickerButton />

            {/* Separate Game Sound (SFX) Toggle */}
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                const wasMuted = isSfxMuted;
                toggleSfxMute();
                if (wasMuted) setTimeout(() => sfx.playPop(), 20);
              }}
              aria-label={isSfxMuted ? "Unmute game sounds" : "Mute game sounds"}
              className={`flex items-center gap-1.5 rounded-full px-4 py-3 font-extrabold shadow-md border-2 active:scale-95 transition-all cursor-pointer ${
                isSfxMuted
                  ? "bg-rose-500 border-rose-300 text-white"
                  : "bg-white border-sky-200 text-slate-800 hover:bg-sky-50"
              }`}
            >
              {isSfxMuted ? (
                <>
                  <VolumeX className="w-5 h-5" />
                  <span className="hidden sm:inline">SFX Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-5 h-5 text-emerald-600" />
                  <span className="hidden sm:inline">SFX On</span>
                </>
              )}
            </button>

            {/* Separate Person Voice Narration Toggle */}
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                toggleVoiceMute();
              }}
              aria-label={isVoiceMuted ? "Unmute voice narration" : "Mute voice narration"}
              className={`flex items-center gap-1.5 rounded-full px-4 py-3 font-extrabold shadow-md border-2 active:scale-95 transition-all cursor-pointer ${
                isVoiceMuted
                  ? "bg-rose-500 border-rose-300 text-white"
                  : "bg-white border-sky-200 text-slate-800 hover:bg-sky-50"
              }`}
            >
              {isVoiceMuted ? (
                <>
                  <MicOff className="w-5 h-5" />
                  <span className="hidden sm:inline">Voice Off</span>
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5 text-sky-600" />
                  <span className="hidden sm:inline">Voice On</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Continue Playing Banner (Resume right where the student left off!) */}
        {lastPlayedGame && (
          <section aria-label="Continue playing" className="mb-7">
            <Link
              href={`/play/${lastPlayedGame.game.slug}`}
              onClick={() => {
                sfx.unlock();
                sfx.playPop();
                stopSpeaking();
              }}
              className="group flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-gradient-to-r from-indigo-500 via-sky-500 to-teal-500 p-4 sm:p-5 text-white shadow-xl border-4 border-white hover:scale-[1.01] active:scale-[0.99] transition-all"
            >
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/25 text-4xl shadow-inner group-hover:scale-110 transition-transform">
                  {lastPlayedGame.game.emoji}
                </span>
                <div>
                  <span className="inline-block rounded-full bg-amber-300 text-amber-950 px-3 py-0.5 text-xs font-black uppercase tracking-wide mb-1">
                    Continue Playing
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black leading-tight">
                    {lastPlayedGame.game.title}
                  </h2>
                  <p className="text-sm font-bold text-sky-100">
                    Next: Round {lastPlayedGame.rounds + 1} • ⭐ {lastPlayedGame.stars} earned
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white text-sky-700 px-6 py-3 font-black text-lg shadow-md group-hover:bg-amber-50 transition-colors">
                <Play className="w-6 h-6 fill-sky-600" />
                <span>Resume</span>
              </div>
            </Link>
          </section>
        )}

        {/* Visual Age-Group Filter Pills */}
        <section aria-label="Filter games by grade" className="mb-8">
          <div className="flex flex-wrap items-center gap-3">
            {FILTER_PILLS.map((pill) => {
              const isActive = selectedFilter === pill.label;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => handleFilterSelect(pill.label)}
                  className={`flex items-center gap-2.5 rounded-full px-6 py-3.5 text-lg sm:text-xl font-black border-4 shadow-md transition-all active:scale-95 cursor-pointer ${
                    isActive
                      ? `${pill.color} scale-105 shadow-lg`
                      : "bg-white/90 border-white text-slate-700 hover:bg-white hover:scale-102"
                  }`}
                >
                  <span className="text-2xl">{pill.emoji}</span>
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Games Grid */}
        <section aria-label="Available 3D Games">
          {filteredGames.length === 0 ? (
            <div className="rounded-[2rem] bg-white/85 p-12 text-center shadow-lg border-4 border-white">
              <p className="text-2xl font-black text-slate-700">
                More games coming soon for {selectedFilter}! 🌟
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredGames.map((game) => {
                const entry = progressMap[game.slug];
                const savedRounds = entry?.rounds ?? 0;
                const savedStars = entry?.stars ?? 0;
                const nextRoundNum = savedRounds + 1;

                const playHref =
                  selectedFilter !== "All"
                    ? `/play/${game.slug}?age=${encodeURIComponent(selectedFilter)}`
                    : `/play/${game.slug}`;

                return (
                  <div
                    key={game.id}
                    onMouseEnter={(e) => handleNarrateCard(e, game)}
                    className="group relative flex flex-col justify-between rounded-[2.25rem] bg-white p-4 shadow-xl border-4 border-white hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-200"
                  >
                    {/* Colorful 3D-feel Card Banner */}
                    <div
                      className={`relative flex items-center justify-center h-48 rounded-[1.75rem] bg-gradient-to-br ${game.thumbnailColor} overflow-hidden shadow-inner`}
                    >
                      <span className="text-8xl drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
                        {game.emoji}
                      </span>

                      {/* Speaker button on card for zero-reading narration */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          handleNarrateCard(e, game);
                        }}
                        aria-label={`Hear about ${game.title}`}
                        className="absolute top-3 right-3 flex items-center justify-center w-12 h-12 rounded-full bg-white/90 hover:bg-white text-sky-600 shadow-md active:scale-90 transition-all cursor-pointer"
                      >
                        <Volume2 className="w-6 h-6" />
                      </button>

                      {/* Subject Badge */}
                      <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/90 px-3.5 py-1 text-xs font-black text-slate-800 shadow">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        {game.subject}
                      </span>
                    </div>

                    {/* Card Details */}
                    <div className="flex flex-col flex-1 justify-between pt-4 px-2 pb-2">
                      <div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {game.ageGroup.map((age) => (
                            <span
                              key={age}
                              className={`rounded-full px-3 py-0.5 text-xs font-black border ${game.accentColor}`}
                            >
                              {age}
                            </span>
                          ))}
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 mb-1.5">
                          {game.title}
                        </h2>
                        <p className="text-sm sm:text-base font-bold text-slate-600 leading-snug mb-5">
                          {game.description}
                        </p>
                      </div>

                      {/* Giant Touch-Friendly Play / Resume Button */}
                      {savedRounds > 0 && (
                        <div className="flex items-center justify-between gap-2 text-xs font-black text-sky-800 bg-sky-50 border border-sky-200 rounded-xl px-3 py-1.5 mb-2.5">
                          <span>Round {nextRoundNum} next</span>
                          <div className="flex items-center gap-2">
                            <span>⭐ {savedStars}</span>
                            <button
                              type="button"
                              onClick={() => handleResetGame(game)}
                              title={`Reset ${game.title} progress`}
                              aria-label={`Reset ${game.title} progress`}
                              className="flex items-center gap-1 rounded-full bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 px-2 py-0.5 text-[11px] font-black transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reset</span>
                            </button>
                          </div>
                        </div>
                      )}
                      <Link
                        href={playHref}
                        onClick={() => {
                          sfx.unlock();
                          sfx.playPop();
                          stopSpeaking();
                        }}
                        className="flex items-center justify-center gap-3 w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 py-4 text-white font-black text-xl shadow-lg border-b-4 border-teal-700 active:translate-y-0.5 active:border-b-0 transition-all"
                      >
                        <Play className="w-7 h-7 fill-white" />
                        <span>
                          {savedRounds > 0
                            ? `Resume Round ${nextRoundNum}`
                            : "Play Now!"}
                        </span>
                      </Link>
                    </div>
                  </div>
                );
              })}

              {/* Future Plugin Placeholder Card */}
              <div className="flex flex-col items-center justify-center rounded-[2.25rem] border-4 border-dashed border-sky-300 bg-white/50 p-8 text-center min-h-[340px]">
                <span className="text-6xl mb-3">🧩</span>
                <h3 className="text-xl font-black text-sky-900 mb-1">
                  More Adventures Soon!
                </h3>
                <p className="text-sm font-bold text-sky-700 max-w-xs">
                  New 3D math, phonics, and science worlds plug right into the
                  lobby.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      <StudentPickerModal
        isOpen={pickerOpen}
        canClose={Boolean(activeStudent)}
        onClose={() => setPickerOpen(false)}
        onSelect={handleSelectStudent}
      />
    </main>
  );
}
