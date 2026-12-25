# DigiForge Solutions platform

React, Vite and TypeScript starter for the DigiForge agency website and business workspace. Configure Supabase before collecting enquiries or enabling team/client accounts.

## Local development

1. Install Node.js 20+ and npm.
2. Run `npm install`, `npm run dev`, `npm test` and `npm run build`.
3. Copy `.env.example` to `.env.local`, then set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and the WhatsApp number in international digits (no `+`).
4. Apply all files in `supabase/migrations` in the Supabase SQL editor or with the Supabase CLI.

Do not put a service role key in a `VITE_` variable. The browser uses only the publishable/anon key; RLS is required. Configure Auth email verification and password reset in Supabase Auth settings. Admin role assignment is a trusted operator task: create the user's account, then set `roles.role='admin'` for that user's UUID using the Supabase SQL editor. Never expose that operation to public registration.

## Supabase and production

The migrations create the relational business schema and RLS policies, the private `project-files` bucket, and public `portfolio` and `service-images` buckets. The services migration installs eight service categories and 67 offerings with the requested indicative prices. Service categories and offerings can be managed under Admin → Content → Services. The public quote form calls the `submit-enquiry` Edge Function, which validates service selections, rate limits submissions, and stores records in the existing enquiry system with the service key on the server. Public visitors can read only active categories and published services. Customer project and invoice reads are constrained to the authenticated profile linked to that customer.

Deploy migrations and the enquiry function with the Supabase CLI:

```sh
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy submit-enquiry
supabase secrets set PUBLIC_ORIGIN=https://your-domain.example RATE_LIMIT_SALT=a-long-random-value
```

To enable enquiry email notifications, also set `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, and `EMAIL_FROM` as function secrets. Verify the sender domain with your email provider. The function saves the enquiry even if the optional notification provider is not configured. The rate limit is five submissions per IP per hour; only a hash of the IP address is retained.

Deploy the Vite project to Vercel with `npm run build` and output directory `dist`. Add the three frontend environment variables in Vercel. Connect the verified domain. Sitemap and robots endpoints generate absolute URLs from the deployed host. Cloudflare may manage DNS and proxy/WAF; keep TLS enabled. For email notifications, add an Edge Function or server-side provider integration (for example Resend) with secrets stored as Supabase function secrets. Do not call an email API with a secret from the browser. A future M-Pesa Daraja integration must verify callbacks server-side, store a unique callback/idempotency reference, and record a payment only after verification.

## Operations

Enable scheduled database backups and periodically test restoring to a separate project. Before launch, enter verified business contact details, add approved portfolio work and publish real blog content, review RLS as an admin and client, configure transactional email, and verify domain ownership. Website package pricing is editable in `pricing_packages`; additional price items and business contact/SEO/social settings are editable in the admin workspace. Manual payments are only recorded when an authorized administrator submits a verified receipt.

## Current scope

The public pages include a searchable, filterable services catalogue, service detail pages, featured services, and a quote request form. Admins can manage service categories and services, including images, pricing, ordering, featured status, publication, and SEO fields. The responsive navigation, pricing, FAQs, testimonials, contact details, portfolio and journal, plus the admin workspace and client portal are also present. The admin workspace supports enquiry search/filters, status changes, internal notes and follow-up dates, archiving, customer/project creation, progress and milestone updates, private project file delivery, multi-line invoices with print-to-PDF, verified manual payment recording, article scheduling/editing, portfolio editing, FAQ/testimonial editing, business settings and database-backed analytics. Clients can view only their own projects and invoices, follow milestones, download shared files, receive project/payment notices and send project messages/feedback. Password reset screens are included. Without Supabase, enquiries cannot be submitted and admin/client workspaces cannot sign in. M-Pesa callbacks, payment-provider reconciliation and transactional customer email templates remain to be implemented before the full business suite is in production.

