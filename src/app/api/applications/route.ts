import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { applicationStatusSchema, createApplicationSchema } from "@/lib/validations/application";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;

    const search = searchParams.get("search")?.trim();
    const status = searchParams.get("status");
    const page = Number(searchParams.get("page") ?? "1");
    const limit = Number(searchParams.get("limit") ?? "20");

    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      return NextResponse.json({ message: "Invalid pagination parameters." }, { status: 400 });
    }

    let parsedStatus;

    if (status) {
      const result = applicationStatusSchema.safeParse(status);

      if (!result.success) {
        return NextResponse.json({ message: "Invalid application status." }, { status: 400 });
      }

      parsedStatus = result.data;
    }

    const where = {
      userId: session.user.id,
      ...(parsedStatus ? { status: parsedStatus } : {}),
      ...(search
        ? {
            OR: [
              {
                company: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                role: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };

    const [applications, total, statusCounts] = await Promise.all([
      prisma.application.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.application.count({ where }),

      prisma.application.groupBy({
        by: ["status"],
        where: {
          userId: session.user.id,
        },
        _count: {
          _all: true,
        },
      }),
    ]);

    const summary = {
      total: statusCounts.reduce((sum, item) => sum + item._count._all, 0),
      applied: statusCounts.find((item) => item.status === "APPLIED")?._count._all ?? 0,
      interviews: statusCounts.find((item) => item.status === "INTERVIEW")?._count._all ?? 0,
      offers: statusCounts.find((item) => item.status === "OFFER")?._count._all ?? 0,
      rejected: statusCounts.find((item) => item.status === "REJECTED")?._count._all ?? 0,
    };

    return NextResponse.json({
      data: applications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary,
    });
  } catch (error) {
    console.error("Get applications error:", error);

    return NextResponse.json({ message: "Failed to retrieve applications." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    const parsed = createApplicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid application data.",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { company, role, location, jobUrl, jobDescription, status, appliedAt, notes } = parsed.data;

    const initialStatus = status ?? "SAVED";

    const application = await prisma.application.create({
      data: {
        company,
        role,
        location,
        jobUrl,
        jobDescription,
        status: initialStatus,
        appliedAt,
        notes,

        userId: session.user.id,

        events: {
          create: {
            newStatus: initialStatus,
            note: "Application created",
          },
        },
      },
      include: {
        events: true,
      },
    });

    return NextResponse.json(
      {
        message: "Application created successfully.",
        data: application,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create application error:", error);

    return NextResponse.json({ message: "Failed to create application." }, { status: 500 });
  }
}
