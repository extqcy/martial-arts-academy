import { supabase } from './supabase-config.js';
import { showToast, getSession } from './app.js';

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showToast(error.message, 'error');
      return;
    }

    const session = await getSession();
    if (!session?.user) {
      showToast('Login completed. Please refresh.', 'warning');
      return;
    }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
    showToast('Welcome back.');
    window.location.href = profile?.role === 'staff' ? 'staff-portal.html' : 'dashboard.html';
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const password2 = document.getElementById('registerPasswordConfirm').value;

    if (password !== password2) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: 'member',
        },
      },
    });

    if (error) {
      showToast(error.message, 'error');
      return;
    }

    showToast('Account created. You can now sign in.');
    document.querySelector('#login-tab').click();
    registerForm.reset();
  });
}
