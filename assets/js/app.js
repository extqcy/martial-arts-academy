import { supabase } from './supabase-config.js';

const toastContainer = document.getElementById('toastContainer');

export function showToast(message, type = 'success') {
  if (!toastContainer) {
    window.alert(message);
    return;
  }

  const color = type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'success';
  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-bg-${color} border-0`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;
  toastContainer.appendChild(toast);
  const bsToast = new bootstrap.Toast(toast, { delay: 3200 });
  bsToast.show();
  toast.addEventListener('hidden.bs.toast', () => toast.remove());
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getUserProfile() {
  const session = await getSession();
  if (!session?.user) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();
  if (error) return null;
  return data;
}

export async function requireAuth({ staffOnly = false } = {}) {
  const session = await getSession();
  if (!session?.user) {
    window.location.href = 'login.html';
    return null;
  }
  const profile = await getUserProfile();
  if (staffOnly && profile?.role !== 'staff') {
    window.location.href = 'dashboard.html';
    return null;
  }
  return { session, profile };
}

async function hydrateNav() {
  const session = await getSession();
  const profile = await getUserProfile();
  const authCta = document.querySelector('[data-auth-cta]');
  const authOnly = document.querySelectorAll('[data-auth-only]');
  const guestOnly = document.querySelectorAll('[data-guest-only]');
  const profileName = document.querySelector('[data-profile-name]');
  const staffLink = document.querySelector('[data-staff-link]');

  if (profileName && profile) {
    profileName.textContent = profile.full_name || profile.email || 'Member';
  }

  authOnly.forEach((el) => el.classList.toggle('d-none', !session));
  guestOnly.forEach((el) => el.classList.toggle('d-none', !!session));

  if (staffLink && profile?.role === 'staff') {
    staffLink.classList.remove('d-none');
  }

  if (authCta) {
    if (session) {
      authCta.textContent = profile?.role === 'staff' ? 'Staff Portal' : 'Dashboard';
      authCta.href = profile?.role === 'staff' ? 'staff-portal.html' : 'dashboard.html';
      authCta.classList.remove('btn-outline-dark');
      authCta.classList.add('btn-brand');
    } else {
      authCta.textContent = 'Join Now';
      authCta.href = 'login.html';
      authCta.classList.add('btn-outline-dark');
      authCta.classList.remove('btn-brand');
    }
  }
}

async function handleLogout() {
  const logoutButtons = document.querySelectorAll('[data-logout]');
  logoutButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = 'login.html';
    });
  });
}

window.addEventListener('DOMContentLoaded', async () => {
  await hydrateNav();
  await handleLogout();
});
