import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid student ID." }, { status: 400 });
    }

    const db = await getDb();
    const doc = await db
      .collection("students")
      .findOne({ _id: new ObjectId(id) });

    if (!doc) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json({ student: { ...doc, _id: doc._id.toString() } });
  } catch (err) {
    console.error("GET /api/students/[id]/progress failed:", err);
    return NextResponse.json(
      { error: "Unable to load student progress." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid student ID." }, { status: 400 });
    }

    const body = (await req.json()) as {
      gameSlug?: string;
      starsEarned?: number;
      roundsCompleted?: number;
    };

    const gameSlug = body.gameSlug?.trim();
    if (!gameSlug) {
      return NextResponse.json(
        { error: "Missing gameSlug." },
        { status: 400 }
      );
    }

    const starsEarned = Math.max(0, Math.min(10, Number(body.starsEarned ?? 1)));
    const roundsCompleted = Math.max(0, Math.min(10, Number(body.roundsCompleted ?? 1)));
    const now = new Date().toISOString();

    const db = await getDb();
    const updated = await db.collection("students").findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $inc: {
          totalStars: starsEarned,
          [`gamesPlayed.${gameSlug}.stars`]: starsEarned,
          [`gamesPlayed.${gameSlug}.rounds`]: roundsCompleted,
        },
        $set: {
          lastPlayedAt: now,
          [`gamesPlayed.${gameSlug}.lastPlayedAt`]: now,
        },
      },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json({
      student: { ...updated, _id: updated._id.toString() },
    });
  } catch (err) {
    console.error("POST /api/students/[id]/progress failed:", err);
    return NextResponse.json(
      { error: "Unable to save progress." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid student ID." }, { status: 400 });
    }

    const url = new URL(req.url);
    const gameSlug = url.searchParams.get("gameSlug")?.trim();
    if (!gameSlug) {
      return NextResponse.json(
        { error: "Missing gameSlug query parameter." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const collection = db.collection("students");
    const existing = await collection.findOne({ _id: new ObjectId(id) });

    if (!existing) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    const gameEntry = (
      existing.gamesPlayed as Record<string, { stars?: number }> | undefined
    )?.[gameSlug];
    const starsToRemove = Math.max(0, Number(gameEntry?.stars ?? 0));
    const currentTotal = Math.max(0, Number(existing.totalStars ?? 0));
    const nextTotal = Math.max(0, currentTotal - starsToRemove);

    const updated = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $unset: { [`gamesPlayed.${gameSlug}`]: "" },
        $set: { totalStars: nextTotal },
      },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json({
      student: { ...updated, _id: updated._id.toString() },
    });
  } catch (err) {
    console.error("DELETE /api/students/[id]/progress failed:", err);
    return NextResponse.json(
      { error: "Unable to reset game progress." },
      { status: 500 }
    );
  }
}
