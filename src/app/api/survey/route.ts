import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { connectToDatabase } from "@/lib/db";
import Survey from "@/models/Survey";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

const resend = new Resend(process.env.RESEND_API_KEY);

// Server-side validation mirrors the survey form's required fields, so
// requests that bypass the form (bots, probes) can't store empty records.
const text = (max = 200) => z.string().trim().max(max);
const optionalText = (max = 200) => text(max).optional().default("");
const required = (label: string, max = 200) =>
  text(max).min(1, `${label} is required`);

// Accepts either an array of strings or a single string for multi-selects.
const stringOrArray = z
  .union([text(), z.array(text()).max(30)])
  .optional()
  .transform((v) =>
    v === undefined ? [] : Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []
  );
const requiredList = (label: string) =>
  stringOrArray.refine((v) => v.length > 0, `${label} is required`);

const surveySchema = z.object({
  cities: requiredList("Preferred cities"),
  travel: required("Willing to travel"),
  days: requiredList("Preferred days"),
  times: requiredList("Preferred times"),
  length: required("Event length"),
  formats: requiredList("Formats"),
  topics: stringOrArray,
  idea: optionalText(2000),
  ceImportance: optionalText(),
  firstName: required("First name", 100),
  lastName: required("Last name", 100),
  email: text(254).pipe(z.email("Invalid email address")),
  phone: optionalText(30),
  zip: required("Zip", 10),
  practice: optionalText(),
  role: required("Role", 100),
  consent: z.literal("yes", { message: "Consent is required" }),
  utmSource: optionalText(),
  utmMedium: optionalText(),
  utmCampaign: optionalText(),
  utmContent: optionalText(),
  utmTerm: optionalText(),
  fbclid: optionalText(500),
  page: optionalText(500),
  submittedAt: z.string().optional(),
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );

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

    const clientDate = d.submittedAt ? new Date(d.submittedAt) : null;
    const survey = await Survey.create({
      ...d,
      submittedAt:
        clientDate && !isNaN(clientDate.getTime()) ? clientDate : new Date(),
    });

    // Notify the team — same recipient as the Contact page callback form.
    const recipient = "Bill.hodges@synergy3d.net";
    const sender = process.env.EMAIL_FROM || "noreply@synergy3d.net";
    const fullName =
      [d.firstName, d.lastName].filter(Boolean).join(" ").trim() || "A dentist";

    // HTML-escaped copies of user input for the email body.
    const e = {
      fullName: escapeHtml(fullName),
      practice: escapeHtml(d.practice),
      role: escapeHtml(d.role),
      phone: escapeHtml(d.phone),
      email: escapeHtml(d.email),
      zip: escapeHtml(d.zip),
      cities: escapeHtml(d.cities.join(", ")),
      travel: escapeHtml(d.travel),
      days: escapeHtml(d.days.join(", ")),
      times: escapeHtml(d.times.join(", ")),
      length: escapeHtml(d.length),
      formats: escapeHtml(d.formats.join(", ")),
      topics: escapeHtml(d.topics.join(", ")),
      ceImportance: escapeHtml(d.ceImportance),
      idea: escapeHtml(d.idea),
    };

    const html = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="background: linear-gradient(135deg, #0a1045 0%, #1344c4 100%); padding: 30px 24px; text-align: center; color: #FEFFFE;">
          <h1 style="margin: 0; font-size: 18px; font-weight: 700; letter-spacing: 0.5px;">Synergy 3D Digital Lab</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; color: #a5b4fc; font-weight: 500;">New Workshop Survey Response</p>
        </div>

        <div style="padding: 30px 24px; background-color: #ffffff;">
          <h2 style="color: #0a1045; margin-top: 0; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px;">Contact Information</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            ${row("Name", e.fullName)}
            ${row("Practice", e.practice)}
            ${row("Role", e.role)}
            ${row(
              "Phone",
              e.phone
                ? `<a href="tel:${e.phone}" style="color: #1344c4; text-decoration: none;">${e.phone}</a>`
                : ""
            )}
            ${row(
              "Email",
              `<a href="mailto:${e.email}" style="color: #1344c4; text-decoration: none;">${e.email}</a>`
            )}
            ${row("Zip", e.zip)}
          </table>

          <h2 style="color: #0a1045; margin-top: 24px; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px;">Event Preferences</h2>
          <table style="width: 100%; border-collapse: collapse;">
            ${row("Preferred cities", e.cities)}
            ${row("Willing to travel", e.travel)}
            ${row("Preferred days", e.days)}
            ${row("Preferred times", e.times)}
            ${row("Event length", e.length)}
            ${row("Formats", e.formats)}
            ${row("Topics", e.topics)}
            ${row("Importance of CE credits", e.ceImportance)}
            ${row("Their idea / notes", e.idea)}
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
