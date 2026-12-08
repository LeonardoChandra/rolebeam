import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { extractPdfText } from "@/lib/resume/extract-pdf";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const resumes = await prisma.resume.findMany({
      where: {
        userId: session.user.id,
      },
      select: {
        id: true,
        name: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      data: resumes,
    });
  } catch (error) {
    console.error("Get resumes error:", error);

    return NextResponse.json({ message: "Failed to retrieve resumes." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");

    // Allow a small amount of multipart form-data overhead.
    if (Number.isFinite(contentLength) && contentLength > 5 * 1024 * 1024 + 100_000) {
      return NextResponse.json({ message: "Upload must not exceed 5 MB." }, { status: 413 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const name = formData.get("name");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "A PDF file is required." }, { status: 400 });
    }

    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ message: "Resume name is required." }, { status: 400 });
    }

    if (name.trim().length > 150) {
      return NextResponse.json({ message: "Resume name must not exceed 150 characters." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ message: "Only PDF files are supported." }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "PDF file must not exceed 5 MB." }, { status: 413 });
    }

    const extractedText = await extractPdfText(file);

    const resume = await prisma.resume.create({
      data: {
        name: name.trim(),
        originalName: file.name.slice(0, 255),
        mimeType: "application/pdf",
        sizeBytes: file.size,
        extractedText,
        userId: session.user.id,
      },
      select: {
        id: true,
        name: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        message: "Resume uploaded successfully.",
        data: resume,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Upload resume error:", error);

    const message = error instanceof Error ? error.message : "Failed to upload resume.";

    if (message.includes("PDF") || message.includes("empty") || message.includes("readable text")) {
      return NextResponse.json({ message }, { status: 400 });
    }

    return NextResponse.json({ message: "Failed to process the uploaded resume." }, { status: 500 });
  }
}
