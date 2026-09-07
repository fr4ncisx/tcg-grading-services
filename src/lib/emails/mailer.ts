import { Resend } from "resend";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/data/site-config";

const resend = new Resend(process.env.RESEND_API_KEY ?? "re_test");

export async function sendEmail(opts: {
  to: string;
  subject: string;
  react: React.ReactElement;
}) {
  try {
    await resend.emails.send({
      from: `${SITE_NAME} <${SUPPORT_EMAIL}>`,
      to: opts.to,
      subject: opts.subject,
      react: opts.react,
    });
  } catch {}
}
