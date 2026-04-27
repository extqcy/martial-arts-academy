# Martial Arts Academy Website

Multipage website for a martial arts academy with public pages, member access and staff access.

## Pages

- index.html
- classes.html
- membership.html
- about.html
- login.html
- dashboard.html
- staff-portal.html

## Setup notes

- The site uses Supabase for authentication and data storage.
- Update `assets/js/supabase-config.js` if your project URL or publishable key changes.
- Keep Email sign-in enabled in Supabase.
- For staff access, update the user role in the `profiles` table to `staff`.

## Hosting

Upload the site files to your GitHub repository and enable GitHub Pages from the main branch root folder.
