import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('PUBLIC_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: cors });
  try {
    const payload = await request.json();
    if (payload.website) return Response.json({ ok: true }, { headers: cors });
    const full_name = String(payload.full_name || '').trim().slice(0, 160);
    const email = String(payload.email || '').trim().toLowerCase().slice(0, 254);
    const description = String(payload.description || '').trim().slice(0, 8000);
    const categoryId = String(payload.category_id || '').trim() || null;
    const serviceId = String(payload.service_id || '').trim() || null;
    const requestKey = String(payload.request_key || '').trim() || null;
    const preferredDate = String(payload.preferred_completion_date || '').trim() || null;
    const budget = String(payload.budget || '').trim() || null;
    if (full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || description.length < 5 ||
        (categoryId && !/^[0-9a-f-]{36}$/i.test(categoryId)) || (serviceId && !/^[0-9a-f-]{36}$/i.test(serviceId)) ||
        (requestKey && !/^[0-9a-f-]{36}$/i.test(requestKey)) || (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) ||
        (budget && (!/^\d+(?:\.\d{1,2})?$/.test(budget) || Number(budget) < 0 || Number(budget) > 1000000000000))) {
      return Response.json({ error: 'Please check your name, email and project details.' }, { status: 400, headers: cors });
    }
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) throw new Error('Server configuration is incomplete.');
    const admin = createClient(url, key, { auth: { persistSession: false } });
    if (requestKey) {
      const { data: existing } = await admin.from('enquiries').select('reference').eq('request_key', requestKey).maybeSingle();
      if (existing) return Response.json({ ok: true, reference: existing.reference, duplicate: true }, { headers: cors });
    }
    let categoryName = '';
    if (categoryId) {
      const { data: category } = await admin.from('service_categories').select('name').eq('id', categoryId).eq('is_active', true).maybeSingle();
      if (!category) return Response.json({ error: 'Please choose an active service category.' }, { status: 400, headers: cors });
      categoryName = category.name;
    }
    let serviceName = '';
    if (serviceId) {
      const { data: service } = await admin.from('services').select('title,category_id').eq('id', serviceId).eq('published', true).eq('is_active', true).maybeSingle();
      if (!service || (categoryId && service.category_id !== categoryId)) return Response.json({ error: 'Please choose an active service.' }, { status: 400, headers: cors });
      serviceName = service.title;
    }
    if (preferredDate && (Number.isNaN(Date.parse(`${preferredDate}T00:00:00Z`)) || new Date(`${preferredDate}T00:00:00Z`).toISOString().slice(0, 10) !== preferredDate)) {
      return Response.json({ error: 'Please enter a valid completion date.' }, { status: 400, headers: cors });
    }

    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const salt = Deno.env.get('RATE_LIMIT_SALT') || key.slice(0, 24);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${forwarded}`));
    const ipHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const { data: allowed, error: rateError } = await admin.rpc('allow_enquiry_submission', { p_ip_hash: ipHash });
    if (rateError) throw rateError;
    if (!allowed) return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429, headers: cors });

    const { data: enquiry, error } = await admin.from('enquiries').insert({
      full_name, email, description,
      business_name: String(payload.business_name || '').slice(0, 200) || null,
      phone: String(payload.phone || '').slice(0, 50) || null,
      location: String(payload.location || '').slice(0, 200) || null,
      industry: categoryName || String(payload.industry || '').slice(0, 100) || null,
      service: serviceName || String(payload.service || '').slice(0, 120) || null,
      category_id: categoryId,
      service_id: serviceId,
      preferred_completion_date: preferredDate,
      request_key: requestKey,
      budget: budget?.slice(0, 80) || null,
      contact_method: String(payload.contact_method || '').slice(0, 40) || null,
    }).select('reference').single();
    if (error?.code === '23505' && requestKey) {
      const { data: existing } = await admin.from('enquiries').select('reference').eq('request_key', requestKey).single();
      return Response.json({ ok: true, reference: existing.reference, duplicate: true }, { headers: cors });
    }
    if (error) throw error;

    const resendKey = Deno.env.get('RESEND_API_KEY');
    const notifyEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');
    const from = Deno.env.get('EMAIL_FROM');
    if (resendKey && notifyEmail && from) {
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from, to: [notifyEmail], subject: `New enquiry ${enquiry.reference}`,
          text: `${full_name} (${email}) sent an enquiry.\n\nCategory: ${categoryName || 'Not specified'}\nService: ${serviceName || payload.service || 'Not specified'}\nBudget: ${budget || 'Not specified'}\nPreferred completion: ${preferredDate || 'Not specified'}\nBusiness: ${payload.business_name || 'Not specified'}\n\n${description}`,
        }),
      });
      if (!emailResponse.ok) console.error('Enquiry saved; notification email provider returned', emailResponse.status);
    }
    return Response.json({ ok: true, reference: enquiry.reference }, { status: 201, headers: cors });
  } catch (error) {
    console.error('submit-enquiry failed', error);
    return Response.json({ error: 'Unable to save the enquiry.' }, { status: 500, headers: cors });
  }
});
