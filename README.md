# MEDCONNECT starter project

This is a starter website for an India-wide MBBS student resource portal.

## Included
- Responsive homepage
- Student registration and login interface
- College/university/year profile fields
- College ID upload flow (private bucket expected)
- Pending/approved student status concept
- Resource upload and search interface
- Resource categories: Question Paper, Assignment, Viva, Seminar PPT, Chart, Model, Practical, Notes
- Supabase SQL starter schema

## Important status
This is starter code, not a deployed production service. Real authentication, database access and file storage require a Supabase project and correct security policies. The included SQL is a starting point and must be reviewed and tested before public launch. Admin approval workflow still needs a secure admin-only interface or server-side function. The browser must never receive a Supabase service-role key.

## Setup outline
1. Create a free Supabase project.
2. Open SQL Editor and run `supabase-schema.sql`.
3. Create two PRIVATE storage buckets named `verification-private` and `resources`.
4. Configure storage policies so student ID images are visible only to authorized admins. Approved users may upload resources; approved students may download resources using short-lived signed URLs.
5. In Supabase Authentication, enable email confirmation. Configure your site's allowed redirect URLs.
6. Copy the Project URL and anon/public key from Supabase project settings into `app.js`.
7. Host the files on a static host such as Cloudflare Pages or GitHub Pages.
8. Before launch, implement a secure admin approval workflow and test every RLS and storage policy with separate pending, approved, rejected and admin accounts.

## Admin workflow still required
An administrator must securely review each uploaded ID and change profile status to `approved` or `rejected`. Do this using a trusted server-side admin function or Supabase dashboard with tightly restricted administrator access. Never add admin/service-role credentials to `app.js`.

## Privacy and safety
- Do not store passwords yourself; Supabase Auth handles authentication.
- College ID documents contain personal information. Keep them in a private bucket, restrict access, define a deletion/retention policy, and do not show them to other students.
- Ask students to upload only material they are allowed to share. Add reporting and takedown procedures for copyrighted or personal material.
- Add file-size/type limits, malware scanning and moderation before accepting public uploads.
