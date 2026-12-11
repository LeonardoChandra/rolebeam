import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;

    // Verify that this resume belongs to the logged-in user.
    const resume = await prisma.resume.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: {
        id: true,
        name: true,
      },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 });
    }

    const analyses = await prisma.aIAnalysis.findMany({
      where: {
        resumeId: resume.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        resumeId: true,
        model: true,
        result: true,
        createdAt: true,
      },
    });

    const data = analyses.map((analysis) => {
      const result = analysis.result as {
        overallScore?: number;
      };

      return {
        id: analysis.id,
        resumeId: analysis.resumeId,
        model: analysis.model,
        overallScore: result.overallScore ?? null,
        createdAt: analysis.createdAt,
      };
    });

    return NextResponse.json({
      data,
      resume,
    });
  } catch (error) {
    console.error("Get resume analysis history error:", error);

    return NextResponse.json({ error: "Failed to retrieve analysis history." }, { status: 500 });
  }
}
