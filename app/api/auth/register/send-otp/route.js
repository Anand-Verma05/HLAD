import { connectDB } from "@/lib/db";
import { jsonError } from "@/lib/auth";
import { isMailConfigured, sendOtpMail } from "@/lib/mailer";
import { clientIp, hit, tooManyRequests } from "@/lib/rate-limit";
import { createCode, deleteCode, OTP_MINUTES, readSignupForm } from "@/lib/signup";
import userModel from "@/models/user";

const HOUR = 60 * 60 * 1000;
// The whole campus can share one IP address, so the per-IP limit is generous and the
// per-email one is strict.
const IP_LIMIT = { limit: 100, windowMs: HOUR };
const EMAIL_LIMIT = { limit: 5, windowMs: HOUR };

// Sign-up step 1. POST { name, email, personalEmail?, password } → emails a 6-digit code to the
// college address. Nothing is added to the users collection yet (see ../route.js for step 2).
export async function POST(req) {
  try {
    const byIp = hit(`otp-ip:${clientIp(req)}`, IP_LIMIT);
    if (!byIp.ok) return tooManyRequests(byIp.retryAfter);

    const { details, problem } = readSignupForm(await req.json().catch(() => ({})));
    if (problem) return jsonError(problem, 400);
    const { email } = details;

    const canSend = isMailConfigured();
    if (!canSend && process.env.NODE_ENV === "production") {
      console.error("Sign-up codes can't be sent: set SMTP_USER and SMTP_PASS");
      return jsonError("Email sign-up isn't available right now. Please use Google instead.", 503);
    }

    await connectDB();
    if (await userModel.exists({ email })) return jsonError("An account with this email already exists", 409);

    const byEmail = hit(`otp-email:${email}`, EMAIL_LIMIT);
    if (!byEmail.ok) return tooManyRequests(byEmail.retryAfter);

    const code = await createCode(email);
    if (!code) return jsonError("We just sent you a code. Wait a minute before asking for another.", 429);

    if (!canSend) {
      // Development without SMTP settings: show the code in the terminal so sign-up can be tested.
      console.log(`[dev] sign-up code for ${email}: ${code}`);
      return Response.json({ message: "Email isn't set up yet, so the code is in the dev server's terminal." });
    }

    try {
      await sendOtpMail(email, code, OTP_MINUTES);
    } catch (err) {
      console.error("Could not send the sign-up code", err);
      await deleteCode(email); // so they can try again straight away
      return jsonError("We couldn't send the email. Please try again.", 502);
    }
    return Response.json({ message: `We sent a 6-digit code to ${email}. Check spam too.` });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
