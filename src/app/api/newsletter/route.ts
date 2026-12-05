import { NextResponse } from "next/server";
import { z } from "zod";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid business or personal email address"),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      subscribed: true,
      email: parsed.data.email,
      message: "Subscribed to Jaibros industrial tooling catalogs & price alerts.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process newsletter signup" },
      { status: 500 }
    );
  }
}
