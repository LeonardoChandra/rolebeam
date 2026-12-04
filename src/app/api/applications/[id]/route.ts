import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateApplicationSchema } from "@/lib/validations/application";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const application = await prisma.application.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        events: {
          orderBy: { createdAt: "desc" },
        },
        analyses: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ message: "Application not found." }, { status: 404 });
    }

    return NextResponse.json({ data: application });
  } catch (error) {
    console.error("Get application error:", error);

    return NextResponse.json({ message: "Failed to retrieve application." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const body: unknown = await request.json();
    const parsed = updateApplicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid application data.",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const data = parsed.data;

    const existingApplication = await prisma.application.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingApplication) {
      return NextResponse.json({ message: "Application not found." }, { status: 404 });
    }

    const statusChanged = data.status !== undefined && data.status !== existingApplication.status;

    const updatedApplication = await prisma.$transaction(async (tx) => {
      const application = await tx.application.update({
        where: { id },
        data,
      });

      if (statusChanged && data.status) {
        await tx.applicationEvent.create({
          data: {
            applicationId: id,
            previousStatus: existingApplication.status,
            newStatus: data.status,
            note: `Status changed from ${existingApplication.status} to ${data.status}`,
          },
        });
      }

      return application;
    });

    return NextResponse.json({
      message: "Application updated successfully.",
      data: updatedApplication,
    });
  } catch (error) {
    console.error("Update application error:", error);

    return NextResponse.json({ message: "Failed to update application." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const result = await prisma.application.deleteMany({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json({ message: "Application not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("Delete application error:", error);

    return NextResponse.json({ message: "Failed to delete application." }, { status: 500 });
  }
}
