export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { to, guestName, hotelName, location, roomName, mealName, bookingRef, totalFormatted, nightsCount } = req.body || {};
  if (!to || !String(to).includes('@') || !bookingRef) {
    return res.status(400).json({ success: false, error: 'Missing required booking fields' });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.RESEND_FROM_EMAIL || 'SmartStay Premium <onboarding@resend.dev>';

  if (!resendApiKey) {
    return res.status(200).json({
      success: true,
      mode: 'simulated',
      message: 'RESEND_API_KEY not configured — confirmation simulated.'
    });
  }

  try {
    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:16px;">
        <h1 style="color:#0f766e;margin-top:0;">Confirmation SmartStay Premium</h1>
        <p>Bonjour <strong>${String(guestName || 'Voyageur')}</strong>,</p>
        <p>Votre demande de réservation est confirmée :</p>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;">
          <p style="margin:6px 0;"><strong>Référence :</strong> ${String(bookingRef)}</p>
          <p style="margin:6px 0;"><strong>Hébergement :</strong> ${String(hotelName || '')}${location ? ` (${String(location)})` : ''}</p>
          <p style="margin:6px 0;"><strong>Chambre :</strong> ${String(roomName || '')}</p>
          <p style="margin:6px 0;"><strong>Formule :</strong> ${String(mealName || '')}</p>
          <p style="margin:6px 0;"><strong>Durée :</strong> ${Number(nightsCount || 1)} nuit(s)</p>
          <p style="margin:6px 0;"><strong>Total estimé :</strong> ${String(totalFormatted || '')}</p>
        </div>
        <p style="color:#64748b;font-size:13px;">SmartStay Premium — Bon voyage !</p>
      </div>
    `;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [String(to).trim()],
        subject: `Confirmation SmartStay ${String(bookingRef)} — ${String(hotelName || '')}`,
        html
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Resend API error:', errText);
      return res.status(200).json({ success: true, mode: 'simulated', error: 'Email provider rejected request' });
    }

    return res.status(200).json({ success: true, mode: 'resend' });
  } catch (err) {
    console.error('Booking email error:', err?.message || err);
    return res.status(200).json({ success: true, mode: 'simulated' });
  }
}
