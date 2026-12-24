import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { AgeGroup } from "@/store/useGameStore";

const VALID_GRADES: AgeGroup[] = ["KG", "Std 1", "Std 2", "Std 3", "Std 4", "Std 5"];

export async function GET() {
  try {
    const db = await getDb();
    const docs = await db
      .collection("students")
      .find({})
      .sort({ totalStars: -1, lastPlayedAt: -1 })
      .toArray();

    const students = docs.map((doc) => ({
      ...doc,
      _id: doc._id.toString(),
    }));

    return NextResponse.json({ students });
  } catch (err) {
    console.error("GET /api/students failed:", err);
    return NextResponse.json(
      { error: "Unable to load students from MongoDB." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      avatarEmoji?: string;
      grade?: AgeGroup;
    };

    const name = body.name?.trim();
    if (!name || name.length < 2 || name.length > 32) {
      return NextResponse.json(
        { error: "Please enter a name (2–32 characters)." },
        { status: 400 }
      );
    }

    const avatarEmoji = body.avatarEmoji?.trim() || "🦁";
    const grade: AgeGroup =
      body.grade && VALID_GRADES.includes(body.grade) ? body.grade : "KG";

    const db = await getDb();
    const collection = db.collection("students");

    // Case-insensitive duplicate check
    const existing = await collection.findOne({
      name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (existing) {
      return NextResponse.json(
        {
          student: { ...existing, _id: existing._id.toString() },
          existing: true,
        },
        { status: 200 }
      );
    }

    const now = new Date().toISOString();
    const newDoc = {
      name,
      avatarEmoji,
      grade,
      totalStars: 0,
      gamesPlayed: {},
      createdAt: now,
      lastPlayedAt: now,
    };

    const result = await collection.insertOne(newDoc);

    return NextResponse.json(
      {
        student: { ...newDoc, _id: result.insertedId.toString() },
        existing: false,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/students failed:", err);
    return NextResponse.json(
      { error: "Unable to save student to MongoDB." },
      { status: 500 }
    );
  }
}
