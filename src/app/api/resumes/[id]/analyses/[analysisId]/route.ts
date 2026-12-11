import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
    analysisId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id, analysisId } = await context.params;

    const analysis = await prisma.aIAnalysis.findFirst({
      where: {
        id: analysisId,
        resumeId: id,
        resume: {
          userId: session.user.id,
        },
      },
      select: {
        id: true,
        resumeId: true,
        result: true,
        model: true,
        createdAt: true,
        resume: {
          select: {
            name: true,
            originalName: true,
          },
        },
      },
    });

    if (!analysis) {
      return NextResponse.json({ error: "Analysis not found." }, { status: 404 });
    }

    return NextResponse.json({
      data: analysis,
    });
  } catch (error) {
    console.error("Get analysis detail error:", error);

    return NextResponse.json({ error: "Failed to retrieve analysis." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id, analysisId } = await context.params;

    const deleted = await prisma.aIAnalysis.deleteMany({
      where: {
        id: analysisId,
        resumeId: id,
        resume: {
          userId: session.user.id,
        },
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "Analysis not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Analysis deleted successfully.",
    });
  } catch (error) {
    console.error("Delete analysis error:", error);

    return NextResponse.json({ error: "Failed to delete analysis." }, { status: 500 });
  }
}
