import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";

function isAuthorized(request: NextRequest): boolean {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) return false;
  const provided = request.headers.get("x-admin-password") || "";
  return provided === configuredPassword;
}

type RegistrationStatus = "pending" | "verified" | "rejected";

function isRegistrationStatus(value: string): value is RegistrationStatus {
  return value === "pending" || value === "verified" || value === "rejected";
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized. Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    await connectToDatabase();
    const statusFilter = request.nextUrl.searchParams.get("status");
    const query: { status?: RegistrationStatus } =
      statusFilter && isRegistrationStatus(statusFilter)
        ? { status: statusFilter }
        : {};

    const registrations = await Registration.find(query)
      .sort({ createdAt: -1 })
      .lean();

    const stats = {
      total: registrations.length,
      pending: registrations.filter((r) => r.status === "pending").length,
      verified: registrations.filter((r) => r.status === "verified").length,
      rejected: registrations.filter((r) => r.status === "rejected").length,
      totalSavedBytes: registrations.reduce(
        (acc, r) =>
          acc +
          Math.max(
            0,
            (r.paymentScreenshot?.originalSizeBytes || 0) -
              (r.paymentScreenshot?.compressedSizeBytes || 0)
          ),
        0
      ),
    };

    return NextResponse.json({ registrations, stats });
  } catch (error) {
    console.error("[GET /api/registrations] Error:", error);
    return NextResponse.json(
      { error: "Failed to load registrations from MongoDB." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized. Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { registrationId, status } = body as {
      registrationId?: string;
      status?: string;
    };

    if (
      !registrationId ||
      !status ||
      !["pending", "verified", "rejected"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid registrationId or status." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await Registration.findOneAndUpdate(
      { registrationId },
      { status },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Registration not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ registration: updated });
  } catch (error) {
    console.error("[PATCH /api/registrations] Error:", error);
    return NextResponse.json(
      { error: "Failed to update registration status." },
      { status: 500 }
    );
  }
}
