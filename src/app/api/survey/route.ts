import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { connectToDatabase } from "@/lib/db";
import Survey from "@/models/Survey";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

const resend = new Resend(process.env.RESEND_API_KEY);

// Accepts either an array of strings or a single string for multi-selects.
const stringOrArray = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) =>
    v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : []
  );

const surveySchema = z.object({
  cities: stringOrArray,
  travel: z.string().optional().default(""),
  days: stringOrArray,
  times: stringOrArray,
  length: z.string().optional().default(""),
  formats: stringOrArray,
  topics: stringOrArray,
  idea: z.string().optional().default(""),
  ceImportance: z.string().optional().default(""),
  firstName: z.string().optional().default(""),
  lastName: z.string().optional().default(""),
  email: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  zip: z.string().optional().default(""),
  practice: z.string().optional().default(""),
  role: z.string().optional().default(""),
  consent: z.string().optional().default(""),
  utmSource: z.string().optional().default(""),
  utmMedium: z.string().optional().default(""),
  utmCampaign: z.string().optional().default(""),
  utmContent: z.string().optional().default(""),
  utmTerm: z.string().optional().default(""),
  fbclid: z.string().optional().default(""),
  page: z.string().optional().default(""),
  submittedAt: z.string().optional(),
});

function row(label: string, value: string) {
  return `
    <tr>
      <td style="padding: 10px 0; color: #64748b; font-size: 14px; width: 35%; font-weight: 400; vertical-align: top;">${label}</td>
      <td style="padding: 10px 0; color: #0a1045; font-size: 15px;">${
        value && value.trim() !== ""
          ? value
          : '<span style="color: #94a3b8; font-style: italic;">Not provided</span>'
      }</td>
    </tr>`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = surveySchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues },
        { status: 400 }
      );
    }

    const d = result.data;

    await connectToDatabase();

    const survey = await Survey.create({
      ...d,
      submittedAt: d.submittedAt ? new Date(d.submittedAt) : new Date(),
    });

    // Notify the team — same recipient as the Contact page callback form.
    const recipient = "Bill.hodges@synergy3d.net";
    const sender = process.env.EMAIL_FROM || "noreply@synergy3d.net";
    const fullName =
      [d.firstName, d.lastName].filter(Boolean).join(" ").trim() || "A dentist";

    const html = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="background: linear-gradient(135deg, #0a1045 0%, #1344c4 100%); padding: 30px 24px; text-align: center; color: #FEFFFE;">
          <h1 style="margin: 0; font-size: 18px; font-weight: 700; letter-spacing: 0.5px;">Synergy 3D Digital Lab</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; color: #a5b4fc; font-weight: 500;">New Workshop Survey Response</p>
        </div>

        <div style="padding: 30px 24px; background-color: #ffffff;">
          <h2 style="color: #0a1045; margin-top: 0; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px;">Contact Information</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            ${row("Name", fullName)}
            ${row("Practice", d.practice)}
            ${row("Role", d.role)}
            ${row(
              "Phone",
              d.phone
                ? `<a href="tel:${d.phone}" style="color: #1344c4; text-decoration: none;">${d.phone}</a>`
                : ""
            )}
            ${row(
              "Email",
              d.email
                ? `<a href="mailto:${d.email}" style="color: #1344c4; text-decoration: none;">${d.email}</a>`
                : ""
            )}
            ${row("Zip", d.zip)}
          </table>

          <h2 style="color: #0a1045; margin-top: 24px; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px;">Event Preferences</h2>
          <table style="width: 100%; border-collapse: collapse;">
            ${row("Preferred cities", d.cities.join(", "))}
            ${row("Willing to travel", d.travel)}
            ${row("Preferred days", d.days.join(", "))}
            ${row("Preferred times", d.times.join(", "))}
            ${row("Event length", d.length)}
            ${row("Formats", d.formats.join(", "))}
            ${row("Topics", d.topics.join(", "))}
            ${row("Importance of CE credits", d.ceImportance)}
            ${row("Their idea / notes", d.idea)}
          </table>
        </div>

        <div style="background: #f1f5f9; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #64748b; font-size: 12px; margin: 0;">Submitted through the Synergy 3D workshop survey.</p>
          <p style="color: #94a3b8; font-size: 11px; margin: 6px 0 0 0;">Received on ${new Date().toLocaleString(
            "en-US",
            { timeZone: "America/New_York" }
          )} EST</p>
        </div>
      </div>
    `;

    // Don't let email failures block the saved response.
    const emailResult = await Promise.allSettled([
      resend.emails.send({
        from: `Synergy 3D Notifications <${sender}>`,
        to: recipient,
        subject: `📋 Workshop Survey: ${fullName}${
          d.practice ? ` — ${d.practice}` : ""
        }`,
        html,
        replyTo: d.email || undefined,
      }),
    ]);

    const r = emailResult[0];
    if (r.status === "rejected") {
      console.error("Survey notification email failed:", r.reason);
    } else if (r.value?.error) {
      console.error("Survey notification email failed:", r.value.error);
    }

    return NextResponse.json({
      success: true,
      message: "Survey submitted successfully",
      id: survey._id,
    });
  } catch (error: any) {
    console.error("Survey route error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

async function isAuthorized() {
  const session = await getServerSession(authOptions);
  return !!session;
}

export async function GET(req: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "5", 10))
    );
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      Survey.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Survey.countDocuments({}),
    ]);

    return NextResponse.json({
      data,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error: any) {
    console.error("GET surveys error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
