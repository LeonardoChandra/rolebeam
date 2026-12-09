import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { analyzeResume } from "@/lib/ai/analyze-resume";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;

    const resume = await prisma.resume.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: {
        id: true,
        extractedText: true,
      },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 });
    }

    if (!resume.extractedText?.trim()) {
      return NextResponse.json({ error: "This resume has no readable text." }, { status: 400 });
    }

    const analysis = await analyzeResume({
      resumeText: resume.extractedText,
    });

    await prisma.aIAnalysis.create({
      data: {
        resumeId: resume.id,
        result: analysis,
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      },
    });

    return NextResponse.json({
      data: analysis,
    });
  } catch (error) {
    console.error("Resume analysis error:", error);

    return NextResponse.json({ error: "Failed to analyze resume. Please try again." }, { status: 500 });
  }
}
