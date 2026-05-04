import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        // Using service role as this is called by unauthenticated users clicking a link
        const { token } = await req.json();

        if (!token) {
            return Response.json({ error: 'Token is required' }, { status: 400 });
        }

        const invitations = await base44.asServiceRole.entities.Invitation.filter({ token });
        
        if (invitations.length === 0) {
             return Response.json({ error: 'Invalid token' }, { status: 404 });
        }
        
        const invite = invitations[0];
        
        // Only update if it's the first click (status is 'sent')
        if (invite.status === 'sent') {
            await base44.asServiceRole.entities.Invitation.update(invite.id, {
                status: 'clicked',
                clicked_at: new Date().toISOString()
            });
        }
        
        return Response.json({ success: true, email: invite.email });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});