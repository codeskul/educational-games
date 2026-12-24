"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Star, Trophy, Loader2, RotateCcw } from "lucide-react";
import { getPublishedGames } from "@/config/gamesRegistry";
import { useGameStore } from "@/store/useGameStore";
import type { StudentProfile } from "@/types/student";

export default function ProgressDashboardPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resettingKey, setResettingKey] = useState<string | null>(null);
  const activeStudent = useGameStore((s) => s.activeStudent);
  const setActiveStudent = useGameStore((s) => s.setActiveStudent);
  const games = getPublishedGames();

  const handleResetStudentGame = async (
    student: StudentProfile,
    gameSlug: string,
    gameTitle: string
  ) => {
    const ok = window.confirm(
      `Reset ${gameTitle} progress for ${student.name}?`
    );
    if (!ok) return;

    const key = `${student._id}:${gameSlug}`;
    setResettingKey(key);
    try {
      const res = await fetch(
        `/api/students/${student._id}/progress?gameSlug=${encodeURIComponent(gameSlug)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Reset failed");
      const data = (await res.json()) as { student: StudentProfile };
      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? data.student : s))
      );
      if (activeStudent?._id === student._id) {
        setActiveStudent(data.student);
      }
    } catch {
      alert("Could not reset progress. Please try again.");
    } finally {
      setResettingKey(null);
    }
  };

  useEffect(() => {
    fetch("/api/students", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load");
        return res.json();
      })
      .then((data: { students: StudentProfile[] }) => {
        setStudents(data.students ?? []);
      })
      .catch(() => setError("Unable to load progress from MongoDB."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-indigo-100 via-sky-50 to-amber-50 px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-slate-800 font-black shadow-md border-2 border-slate-200 hover:bg-sky-50 active:scale-95 transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-sky-600" />
              <span>Lobby</span>
            </Link>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 flex items-center gap-2">
                <Trophy className="w-8 h-8 text-amber-500" />
                <span>Student Progress</span>
              </h1>
              <p className="text-sm sm:text-base font-bold text-slate-600">
                Stars &amp; rounds saved in MongoDB across all CBSE games
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-[2rem] bg-white p-14 shadow-lg border-4 border-white text-sky-600">
            <Loader2 className="w-10 h-10 animate-spin mb-3" />
            <p className="font-bold text-lg">Loading student progress...</p>
          </div>
        ) : error ? (
          <div className="rounded-[2rem] bg-rose-50 p-10 text-center border-4 border-rose-200 text-rose-800 font-bold text-lg">
            {error}
          </div>
        ) : students.length === 0 ? (
          <div className="rounded-[2rem] bg-white p-12 text-center shadow-lg border-4 border-white">
            <p className="text-2xl font-black text-slate-700 mb-2">
              No student records yet!
            </p>
            <p className="text-slate-500 font-bold">
              Go back to the lobby and pick or add a student to start tracking.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[2rem] bg-white shadow-xl border-4 border-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sky-50 border-b-2 border-sky-100 text-slate-700 text-sm font-black uppercase tracking-wide">
                  <th className="px-5 py-4">Student</th>
                  <th className="px-4 py-4">Grade</th>
                  <th className="px-4 py-4 text-center">Total Stars</th>
                  {games.map((g) => (
                    <th key={g.slug} className="px-4 py-4 text-center whitespace-nowrap">
                      <span className="mr-1">{g.emoji}</span>
                      {g.title.replace(" 3D", "")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr
                    key={student._id}
                    className="border-b border-slate-100 hover:bg-amber-50/40 transition-colors"
                  >
                    <td className="px-5 py-4 font-black text-slate-900 whitespace-nowrap">
                      <span className="text-2xl mr-2 align-middle">
                        {student.avatarEmoji}
                      </span>
                      <span className="align-middle text-lg">{student.name}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-indigo-100 text-indigo-800 px-3 py-1 text-xs font-black">
                        {student.grade}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-amber-950 font-black">
                        <Star className="w-4 h-4 fill-white text-white" />
                        {student.totalStars}
                      </span>
                    </td>
                    {games.map((g) => {
                      const entry = student.gamesPlayed?.[g.slug];
                      return (
                        <td
                          key={g.slug}
                          className="px-4 py-4 text-center font-bold text-slate-700"
                        >
                          {entry ? (
                            <span className="inline-flex flex-col items-center leading-tight gap-1">
                              <span className="text-amber-600 font-black">
                                ⭐ {entry.stars}
                              </span>
                              <span className="text-xs text-slate-400">
                                {entry.rounds} rounds
                              </span>
                              <button
                                type="button"
                                disabled={resettingKey === `${student._id}:${g.slug}`}
                                onClick={() =>
                                  handleResetStudentGame(student, g.slug, g.title)
                                }
                                title={`Reset ${g.title} for ${student.name}`}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-700 px-2 py-0.5 text-[10px] font-black transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                <RotateCcw className="w-2.5 h-2.5" />
                                <span>Reset</span>
                              </button>
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
