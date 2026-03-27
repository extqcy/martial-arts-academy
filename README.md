# Martial Arts Academy Website

Bootstrap + Supabase multipage website ready for GitHub Pages.

## Pages
- index.html
- classes.html
- membership.html
- about.html
- login.html
- dashboard.html
- staff-portal.html

## Supabase
The project URL and publishable key are already added in:
- assets/js/supabase-config.js

## Before hosting
1. In Supabase, keep Email auth enabled.
2. Turn email confirmation off for easier testing.
3. Create a normal user from the website.
4. For a staff account, open `profiles` in Supabase and change the `role` field from `member` to `staff`.

## GitHub Pages hosting
1. Upload all files to your GitHub repository root.
2. Go to repository Settings > Pages.
3. Set source to your main branch and root folder.
4. Wait for GitHub Pages to publish.

## Notes
- This is a static front end.
- Data is stored in Supabase, not GitHub.
- You can replace the remote image URLs later with your own files inside `assets/img/`.
