"use client";

import React, { useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getGameBySlug } from "@/config/gamesRegistry";
import type { AgeGroup } from "@/store/useGameStore";

function GameLoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center w-screen h-[100dvh] bg-gradient-to-b from-sky-200 to-sky-100 p-6 text-center">
      <div className="animate-bounce text-7xl mb-4">🚀</div>
      <h2 className="text-3xl font-black text-slate-800 mb-2">
        Building 3D World...
      </h2>
      <p className="text-lg font-bold text-sky-800">Get ready to play!</p>
    </div>
  );
}

export default function PlayGamePage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();

  const slug = params?.slug ?? "";
  const ageParam = searchParams.get("age") as AgeGroup | null;

  const gameMeta = useMemo(() => getGameBySlug(slug), [slug]);

  const DynamicGameComponent = useMemo(() => {
    if (!gameMeta) return null;
    return dynamic(gameMeta.loader, {
      ssr: false,
      loading: () => <GameLoadingScreen />,
    });
  }, [gameMeta]);

  if (!gameMeta || !DynamicGameComponent) {
    return (
      <div className="flex flex-col items-center justify-center w-screen h-[100dvh] bg-sky-100 p-6 text-center">
        <div className="text-7xl mb-4">🗺️</div>
        <h1 className="text-3xl font-black text-slate-900 mb-2">
          Oops! Game Not Found
        </h1>
        <p className="text-lg font-bold text-slate-600 mb-6">
          Let&apos;s go back to the lobby and pick a game!
        </p>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full bg-sky-500 hover:bg-sky-600 px-8 py-4 text-white font-black text-xl shadow-lg active:scale-95 transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
          <span>Back to Lobby</span>
        </Link>
      </div>
    );
  }

  const validAgeGroup: AgeGroup | undefined =
    ageParam && gameMeta.ageGroup.includes(ageParam) ? ageParam : undefined;

  return <DynamicGameComponent ageGroup={validAgeGroup} />;
}
