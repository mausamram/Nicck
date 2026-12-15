# NICCK — E-commerce starter

This package contains a mobile-friendly storefront, Supabase database schema, and starter Razorpay Edge Functions.

## What works immediately
- Responsive NICCK storefront and sample products
- Add/remove items and cart total (stored in this browser)
- Demo products display without a backend

## What needs setup before real customers can use it
- Supabase project, Auth and SQL schema
- Replace Supabase URL and anon/publishable key in `app.js`
- Create products in Supabase
- Set an admin profile role securely
- Deploy and finish Razorpay Edge Functions and test payments
- Configure order validation, stock, shipping, taxes, refunds and privacy/legal pages before launch

## 1. Supabase setup
1. Create a project at https://supabase.com/
2. In the project dashboard open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings > API copy the Project URL and anon/publishable key.
4. Put them in `app.js` as `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The anon key is intended for browser use with correct RLS; never put a service-role key in frontend files.
5. Create a user account through the website. Confirm the email if Supabase asks.
6. In SQL Editor, make your own account admin:
   `update public.profiles set role='admin' where email='YOUR_LOGIN_EMAIL';`
7. Add products using Supabase Table Editor > products. Set `active=true`.

## 2. GitHub Pages publish
1. Open your `nicck` repository on GitHub.
2. Upload all files and folders from this package, keeping the same folder structure. `index.html` must be at the repository root.
3. Commit the upload to the `main` branch.
4. Open repository Settings > Pages.
5. Under Build and deployment choose **Deploy from a branch**.
6. Select branch `main` and folder `/(root)`, then Save.
7. Wait for GitHub Pages to finish. Your site address will look like `https://YOUR-GITHUB-USERNAME.github.io/nicck/`.

## 3. Razorpay — do not skip security
GitHub Pages is static hosting and cannot safely store payment secrets. Deploy the Edge Functions in `supabase/functions/` using the Supabase CLI from a trusted development environment. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` as Supabase function secrets. Never paste the Razorpay secret into `app.js`, GitHub, or a public file. Test in Razorpay test mode first.

The included checkout UI deliberately refuses online payments until the integration is completed. The verification function returns a verified signature result, but production order creation/payment-to-order linking, idempotency, webhook handling and full server-side amount validation still need to be implemented and tested before accepting live payments.

## 4. Admin dashboard
The schema creates the admin role and policies. The admin role can manage products and update orders through Supabase. This starter package does not yet include a visual admin dashboard page; add one only after setting up and testing admin authorization. Do not rely on hiding an admin link as security.

## 5. Before launch
- Replace sample products and images with products you own or have permission to use.
- Add shipping, returns, privacy policy, terms and contact information.
- Test signup, email confirmation, login, COD orders and admin permissions.
- Test payments in Razorpay test mode; switch to live only after verification.
- Never collect card details directly on your website.
