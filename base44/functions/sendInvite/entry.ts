import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { Resend } from 'npm:resend';

const resendApiKey = Deno.env.get('RESEND_API_KEY');
const resend = new Resend(resendApiKey);

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!resendApiKey) {
            return Response.json({ error: 'Configuration Error: RESEND_API_KEY is missing' }, { status: 500 });
        }

        const { email, name } = await req.json();
        
        if (!email) {
            return Response.json({ error: 'Email is required' }, { status: 400 });
        }

        // Generate invitation token and record
        const token = crypto.randomUUID();
        await base44.entities.Invitation.create({
            email,
            name: name || '',
            token,
            status: 'sent'
        });

        const appUrl = req.headers.get("origin");
        const inviteUrl = `${appUrl}/Invite?token=${token}`;

        const { data, error } = await resend.emails.send({
            from: 'Fight-Club <noreply@fight-club.co>',
            to: [email],
            subject: "Welcome to Fight Club — Beta Access",
            html: `
        <!DOCTYPE html>
        <html>
        <body style="background-color: #000000; margin: 0; padding: 0; font-family: Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px; text-align: center; background-color: #000000;">
        <div style="color: #D4AF37; font-size: 28px; font-weight: 900; margin-bottom: 30px; letter-spacing: 2px;">
        FIGHT <span style="color: #ffffff;">CLUB</span>
        </div>
        <div style="background-color: #111111; border: 1px solid #333333; padding: 40px; border-radius: 8px;">
        <h1 style="color: #ffffff; margin-top: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">Welcome to Beta Access</h1>
        <div style="color: #cccccc; font-size: 16px; line-height: 1.6; margin: 20px 0; text-align: left;">
            <p>Hi,</p>
            <p>You’re invited to join the beta version of <strong>Fight Club</strong> — a new platform built for combat athletes who want real insight into their performance. Our AI tracks punch and kick power, strike accuracy, strength output, and other key combat metrics to help elevate your game.</p>
            <p>As a beta member, we’d love your feedback as you explore and review the platform.</p>
            <p>And yes — you’ll also receive a bag of FC goodies as a thank-you for helping us shape the future of combat sports.</p>
        </div>
        <a href="${inviteUrl}" style="display: inline-block; background-color: #D4AF37; color: #000000; padding: 15px 30px; text-decoration: none; font-weight: bold; border-radius: 4px; margin-top: 20px; text-transform: uppercase; letter-spacing: 1px;">
            Join Now
        </a>
        </div>
        <p style="color: #666666; font-size: 12px; margin-top: 30px;">
        Fight-Club Team
        </p>
        </div>
        </body>
        </html>
            `,
            text: `Hi,\n\nYou’re invited to join the beta version of Fight Club — a new platform built for combat athletes who want real insight into their performance. Our AI tracks punch and kick power, strike accuracy, strength output, and other key combat metrics to help elevate your game.\n\nAs a beta member, we’d love your feedback as you explore and review the platform.\n\nAnd yes — you’ll also receive a bag of FC goodies as a thank-you for helping us shape the future of combat sports.\n\nJoin Now: ${inviteUrl}\n\nFight-Club Team`,
        });

        if (error) {
            return Response.json({ error: error.message || "Failed to send email via Resend" }, { status: 400 });
        }

        return Response.json({ success: true, data });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});