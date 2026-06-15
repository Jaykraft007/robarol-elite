import { createClient } from "npm:@supabase/supabase-js@2";

type InquirySource = "contact_page" | "listing_modal";
type InquiryStatus = "new" | "contacted" | "closed";

interface InquiryPayload {
    listingId: string | null;
    fullName: string;
    email: string;
    phone: string;
    location: string;
    message: string;
    source: InquirySource;
    interestLabel: string | null;
    turnstileToken: string | null;
}

interface InquiryRow {
    id: string;
    listing_id: string | null;
    full_name: string;
    email: string;
    phone: string;
    location: string;
    message: string;
    source: InquirySource;
    status: InquiryStatus;
    created_at: string;
    updated_at: string;
    listings?: { title: string | null } | Array<{ title: string | null }> | null;
}

interface InquiryResponse {
    id: string;
    listingId: string | null;
    listingTitle: string | null;
    fullName: string;
    email: string;
    phone: string;
    location: string;
    message: string;
    source: InquirySource;
    status: InquiryStatus;
    createdAt: string;
    updatedAt: string;
}

type EmailInquiry = InquiryResponse & {
    interestLabel: string | null;
};

interface EmailMessage {
    to: string | string[];
    subject: string;
    html: string;
    text: string;
    replyTo?: string;
    idempotencyKey: string;
}

class HttpError extends Error {
    readonly statusCode: number;
    readonly details?: unknown;

    constructor(statusCode: number, message: string, details?: unknown) {
        super(message);
        this.name = "HttpError";
        this.statusCode = statusCode;
        this.details = details;
    }
}

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async (request) => {
    if (request.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        if (request.method !== "POST") {
            throw new HttpError(405, "Method not allowed.");
        }

        const payload = validatePayload(await readJson(request));
        await verifyTurnstile(payload.turnstileToken, request);

        const inquiry = await saveInquiry(payload);
        const emailInquiry: EmailInquiry = {
            ...inquiry,
            interestLabel: payload.interestLabel
        };

        try {
            await sendInquiryEmails(emailInquiry);
        } catch (error) {
            console.error("Inquiry email delivery failed", {
                inquiryId: inquiry.id,
                error: error instanceof Error ? error.message : String(error)
            });
        }

        return jsonResponse(inquiry, 201);
    } catch (error) {
        if (error instanceof HttpError) {
            return jsonResponse({
                message: error.message,
                details: error.details ?? null
            }, error.statusCode);
        }

        console.error("submit-inquiry failed", error);

        return jsonResponse({
            message: "Unable to submit inquiry right now.",
            details: null
        }, 500);
    }
});

async function readJson(request: Request) {
    try {
        return await request.json() as unknown;
    } catch {
        throw new HttpError(400, "Invalid request body.");
    }
}

function validatePayload(input: unknown): InquiryPayload {
    if (!input || typeof input !== "object") {
        throw new HttpError(400, "Inquiry details are required.");
    }

    const payload = input as Record<string, unknown>;
    const source = payload.source;

    if (source !== "contact_page" && source !== "listing_modal") {
        throw new HttpError(400, "Inquiry source is invalid.");
    }

    return {
        listingId: normalizeOptionalUuid(payload.listingId, "Listing"),
        fullName: normalizeRequiredString(payload.fullName, "Full name", 120),
        email: normalizeEmail(payload.email),
        phone: normalizeRequiredString(payload.phone, "Phone", 60),
        location: normalizeRequiredString(payload.location, "Location", 120),
        message: normalizeRequiredString(payload.message, "Message", 5000),
        source,
        interestLabel: normalizeOptionalString(payload.interestLabel, 160),
        turnstileToken: normalizeOptionalString(payload.turnstileToken, 4096)
    };
}

function normalizeRequiredString(value: unknown, label: string, maxLength: number) {
    if (typeof value !== "string") {
        throw new HttpError(400, `${label} is required.`);
    }

    const trimmedValue = value.trim();

    if (!trimmedValue) {
        throw new HttpError(400, `${label} is required.`);
    }

    if (trimmedValue.length > maxLength) {
        throw new HttpError(400, `${label} is too long.`);
    }

    return trimmedValue;
}

function normalizeOptionalString(value: unknown, maxLength: number) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    if (typeof value !== "string") {
        throw new HttpError(400, "Verification token is invalid.");
    }

    const trimmedValue = value.trim();

    if (!trimmedValue) {
        return null;
    }

    if (trimmedValue.length > maxLength) {
        throw new HttpError(400, "Verification token is invalid.");
    }

    return trimmedValue;
}

function normalizeEmail(value: unknown) {
    const email = normalizeRequiredString(value, "Email", 254).toLowerCase();

    if (!emailPattern.test(email)) {
        throw new HttpError(400, "Email address is invalid.");
    }

    return email;
}

function normalizeOptionalUuid(value: unknown, label: string) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    if (typeof value !== "string" || !uuidPattern.test(value)) {
        throw new HttpError(400, `${label} is invalid.`);
    }

    return value;
}

async function verifyTurnstile(token: string | null, request: Request) {
    const secret = Deno.env.get("TURNSTILE_SECRET_KEY") ?? Deno.env.get("CLOUDFLARE_TURNSTILE_SECRET_KEY");

    if (!secret) {
        console.error("TURNSTILE_SECRET_KEY is not configured.");
        throw new HttpError(500, "Inquiry verification is not configured.");
    }

    if (!token) {
        throw new HttpError(400, "Please complete the verification before submitting.");
    }

    const formData = new FormData();
    formData.append("secret", secret);
    formData.append("response", token);

    const ipAddress = getRequestIpAddress(request);

    if (ipAddress) {
        formData.append("remoteip", ipAddress);
    }

    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: formData
    });

    if (!response.ok) {
        throw new HttpError(400, "Unable to verify inquiry. Please try again.");
    }

    const outcome = await response.json() as { success?: boolean; hostname?: string; "error-codes"?: string[] };

    if (!outcome.success) {
        console.warn("Turnstile verification failed", {
            hostname: outcome.hostname ?? null,
            errorCodes: outcome["error-codes"] ?? []
        });
        throw new HttpError(400, "Unable to verify inquiry. Please try again.");
    }
}

function getRequestIpAddress(request: Request) {
    return request.headers.get("cf-connecting-ip")
        ?? request.headers.get("x-real-ip")
        ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
        ?? null;
}

async function saveInquiry(payload: InquiryPayload) {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = getServiceRoleKey();

    if (!supabaseUrl || !serviceRoleKey) {
        throw new HttpError(500, "Inquiry service is not configured.");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });

    const { data, error } = await supabase
        .from("inquiries")
        .insert({
            listing_id: payload.listingId,
            full_name: payload.fullName,
            email: payload.email,
            phone: payload.phone,
            location: payload.location,
            message: payload.message,
            source: payload.source,
            status: "new"
        })
        .select("id, listing_id, full_name, email, phone, location, message, source, status, created_at, updated_at, listings(title)")
        .single<InquiryRow>();

    if (error) {
        console.error("Inquiry insert failed", {
            message: error.message,
            details: error.details,
            code: error.code
        });
        throw new HttpError(500, "Unable to submit inquiry right now.");
    }

    return mapInquiryRow(data);
}

function getServiceRoleKey() {
    const legacyKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (legacyKey) {
        return legacyKey;
    }

    const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");

    if (!secretKeys) {
        return null;
    }

    try {
        const parsedSecretKeys = JSON.parse(secretKeys) as Record<string, unknown>;
        const defaultKey = parsedSecretKeys.default;

        if (typeof defaultKey === "string" && defaultKey) {
            return defaultKey;
        }

        return Object.values(parsedSecretKeys).find((value): value is string => typeof value === "string" && value.length > 0) ?? null;
    } catch {
        return null;
    }
}

function mapInquiryRow(row: InquiryRow): InquiryResponse {
    return {
        id: row.id,
        listingId: row.listing_id,
        listingTitle: extractListingTitle(row.listings),
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        location: row.location,
        message: row.message,
        source: row.source,
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

function extractListingTitle(listings: InquiryRow["listings"]) {
    if (!listings) {
        return null;
    }

    if (Array.isArray(listings)) {
        return listings[0]?.title ?? null;
    }

    return listings.title ?? null;
}

async function sendInquiryEmails(inquiry: EmailInquiry) {
    await Promise.all([
        sendEmail({
            to: inquiry.email,
            subject: "Thank you for contacting Robarol",
            ...buildCustomerEmail(inquiry),
            idempotencyKey: `${inquiry.id}-customer`
        }),
        sendEmail({
            to: getAdminEmail(),
            subject: `New Robarol inquiry - ${inquiry.fullName}`,
            replyTo: inquiry.email,
            ...buildAdminEmail(inquiry),
            idempotencyKey: `${inquiry.id}-admin`
        })
    ]);
}

async function sendEmail(message: EmailMessage) {
    const apiKey = Deno.env.get("RESEND_API_KEY");

    if (!apiKey) {
        throw new Error("RESEND_API_KEY is not configured.");
    }

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": message.idempotencyKey
        },
        body: JSON.stringify({
            from: getFromAddress(),
            to: message.to,
            subject: message.subject,
            html: message.html,
            text: message.text,
            reply_to: message.replyTo
        })
    });

    if (!response.ok) {
        const responseText = await response.text();
        throw new Error(`Email provider rejected message: ${response.status} ${responseText.slice(0, 500)}`);
    }
}

function buildCustomerEmail(inquiry: EmailInquiry) {
    const interest = getInterestLabel(inquiry);
    const firstName = inquiry.fullName.split(/\s+/)[0] || inquiry.fullName;
    const text = [
        "ROBAROL",
        "",
        `Hi ${firstName},`,
        "",
        `Thank you for contacting Robarol. We have received your inquiry about ${interest}.`,
        "",
        "Our team will review availability, details, and the next best step, then reply to you shortly.",
        "",
        `Reference: ${interest}`,
        "",
        "You can reply to this email if you need to add more details.",
        "",
        "Best regards,",
        "Robarol Team",
        "",
        getMailFromAddress(),
        getPublicSiteUrl()
    ].join("\n");

    const html = `
        <div style="margin:0; padding:0; background:#ffffff; font-family:Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#111827;">
            <div style="max-width:600px; margin:0 auto; padding:20px 22px;">
                <p style="margin:0; color:#b54f32; font-size:24px; line-height:1.2; font-weight:700; letter-spacing:0.18em;">ROBAROL</p>
                <div style="margin:16px 0 0; height:1px; line-height:1px; background:#e7e5e4;">&nbsp;</div>

                <p style="margin:24px 0 0; font-size:20px; line-height:1.35; font-weight:400; color:#111827;">Hi ${escapeHtml(firstName)},</p>
                <p style="margin:16px 0 0; font-size:15px; line-height:1.6; font-weight:400; color:#111827;">
                    Thank you for contacting Robarol. We have received your inquiry about <strong style="font-weight:700;">${escapeHtml(interest)}</strong>.
                </p>

                <div style="margin:20px 0 0; height:1px; line-height:1px; background:#e7e5e4;">&nbsp;</div>
                <p style="margin:18px 0 0; color:#b54f32; font-size:12px; line-height:1.35; font-weight:700; letter-spacing:0.04em; text-transform:uppercase;">Reference</p>
                <div style="margin:8px 0 0; border-left:4px solid #b54f32; padding:0 0 0 14px;">
                    <p style="margin:0; font-size:19px; line-height:1.35; font-weight:700; color:#111827;">${escapeHtml(interest)}</p>
                </div>

                <div style="margin:20px 0 0; height:1px; line-height:1px; background:#e7e5e4;">&nbsp;</div>
                <p style="margin:18px 0 0; font-size:15px; line-height:1.6; font-weight:400; color:#111827;">Our team will review availability, details, and the next best step, then reply to you shortly.</p>
                <p style="margin:12px 0 0; font-size:15px; line-height:1.6; font-weight:400; color:#111827;">You can reply to this email if you need to add more details.</p>

                <p style="margin:22px 0 0; font-size:15px; line-height:1.6; color:#111827;">Best regards,<br><strong style="font-weight:700;">Robarol Team</strong></p>

                <div style="margin:22px 0 0; height:1px; line-height:1px; background:#e7e5e4;">&nbsp;</div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0 0; border-collapse:collapse;">
                    <tr>
                        <td style="padding:0 16px 0 0; font-size:14px; line-height:1.5; color:#111827; white-space:nowrap;">
                            <span style="display:inline-block; color:#b54f32; font-size:18px; line-height:1; vertical-align:-2px; margin-right:10px;">&#9993;</span>
                            <a href="mailto:${escapeHtml(getMailFromAddress())}" style="color:#111827; text-decoration:none;">${escapeHtml(getMailFromAddress())}</a>
                        </td>
                        <td style="width:1px; background:#e7e5e4;">&nbsp;</td>
                        <td style="padding:0 0 0 16px; font-size:14px; line-height:1.5; color:#111827; white-space:nowrap;">
                            <span style="display:inline-block; color:#b54f32; font-size:18px; line-height:1; vertical-align:-2px; margin-right:10px;">&#9711;</span>
                            <a href="${escapeHtml(getPublicSiteUrl())}" style="color:#111827; text-decoration:none;">${escapeHtml(getPublicSiteLabel())}</a>
                        </td>
                    </tr>
                </table>
                <p style="margin:16px 0 0; font-size:13px; line-height:1.5; color:#6b7280;">This email was sent regarding your inquiry on Robarol.</p>
            </div>
        </div>
    `;

    return { text, html };
}

function buildAdminEmail(inquiry: EmailInquiry) {
    const interest = getInterestLabel(inquiry);
    const adminUrl = `${getPublicSiteUrl().replace(/\/$/, "")}/admin/inquiries`;
    const sourceLabel = inquiry.source === "contact_page" ? "Contact page" : "Listing modal";
    const text = [
        "A new Robarol inquiry was submitted.",
        "",
        `Name: ${inquiry.fullName}`,
        `Email: ${inquiry.email}`,
        `Phone: ${inquiry.phone}`,
        `Location: ${inquiry.location}`,
        `Source: ${sourceLabel}`,
        `Inquiry: ${interest}`,
        "",
        "Message:",
        inquiry.message,
        "",
        `Admin: ${adminUrl}`
    ].join("\n");

    const html = `
        <div style="margin:0; padding:0; background:#fbfaf7; font-family:Arial, Helvetica, sans-serif; color:#0f172a;">
            <div style="max-width:640px; margin:0 auto; padding:24px 18px;">
                <div style="border:1px solid #e7e5e4; border-radius:14px; background:#ffffff; padding:22px;">
                    <p style="margin:0 0 12px; color:#8f3c28; font-size:12px; font-weight:700; letter-spacing:.04em; text-transform:uppercase;">New Robarol inquiry</p>
                    <table style="border-collapse: collapse; width: 100%;">
                        ${buildTableRow("Name", inquiry.fullName)}
                        ${buildTableRow("Email", inquiry.email)}
                        ${buildTableRow("Phone", inquiry.phone)}
                        ${buildTableRow("Location", inquiry.location)}
                        ${buildTableRow("Source", sourceLabel)}
                        ${buildTableRow("Inquiry", interest)}
                    </table>
                    <div style="margin-top: 16px; padding: 14px; border: 1px solid #e7e5e4; border-radius: 12px; background: #fafaf9;">
                        <p style="margin: 0 0 8px; color:#8f3c28; font-size:12px; font-weight:700;">Message</p>
                        <p style="white-space: pre-wrap; margin: 0; font-size:14px; line-height:22px; color:#334155;">${escapeHtml(inquiry.message)}</p>
                    </div>
                    <p style="margin:16px 0 0;"><a href="${escapeHtml(adminUrl)}" style="color:#b54f32; text-decoration:none; font-weight:700;">Open admin inquiries</a></p>
                </div>
            </div>
        </div>
    `;

    return { text, html };
}

function buildTableRow(label: string, value: string) {
    return `
        <tr>
            <td style="padding: 8px 10px; border: 1px solid #e7e5e4; background: #fafaf9; color:#64748b; font-size:13px; font-weight: 700;">${escapeHtml(label)}</td>
            <td style="padding: 8px 10px; border: 1px solid #e7e5e4; color:#0f172a; font-size:13px;">${escapeHtml(value)}</td>
        </tr>
    `;
}

function getInterestLabel(inquiry: EmailInquiry) {
    return inquiry.listingTitle ?? inquiry.interestLabel ?? (inquiry.source === "contact_page" ? "General inquiry" : "Listing inquiry");
}

function getFromAddress() {
    const name = Deno.env.get("MAIL_FROM_NAME") || "Robarol";
    const address = Deno.env.get("MAIL_FROM_ADDRESS") || "yachts@robarol.com";

    return `${name} <${address}>`;
}

function getMailFromAddress() {
    return Deno.env.get("MAIL_FROM_ADDRESS") || "yachts@robarol.com";
}

function getAdminEmail() {
    return Deno.env.get("MAIL_ADMIN_TO") || "yachts@robarol.com";
}

function getPublicSiteUrl() {
    return Deno.env.get("SITE_URL") || "https://www.robarol.com";
}

function getPublicSiteLabel() {
    return getPublicSiteUrl()
        .replace(/^https?:\/\//, "")
        .replace(/\/$/, "");
}

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => {
        switch (character) {
            case "&":
                return "&amp;";
            case "<":
                return "&lt;";
            case ">":
                return "&gt;";
            case "\"":
                return "&quot;";
            case "'":
                return "&#39;";
            default:
                return character;
        }
    });
}

function jsonResponse(body: unknown, status = 200) {
    return Response.json(body, {
        status,
        headers: corsHeaders
    });
}
