import { supabase } from './supabase-config.js';
import { getSession, showToast } from './app.js';

const planButtons = document.querySelectorAll('[data-plan]');

planButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    const session = await getSession();
    if (!session?.user) {
      showToast('Please sign in to select a membership.', 'warning');
      setTimeout(() => (window.location.href = 'login.html'), 700);
      return;
    }

    const payload = {
      user_id: session.user.id,
      plan_name: button.dataset.plan,
      monthly_price: Number(button.dataset.price),
      sessions_per_week: button.dataset.sessions,
      status: 'active',
    };

    const { error } = await supabase.from('memberships').insert(payload);
    if (error) {
      showToast(error.message, 'error');
      return;
    }

    showToast(`${payload.plan_name} membership added to your account.`);
    setTimeout(() => (window.location.href = 'dashboard.html'), 900);
  });
});

const enquireForm = document.getElementById('enquireForm');
if (enquireForm) {
  enquireForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const session = await getSession();
    if (!session?.user) {
      showToast('Please sign in before sending a request.', 'warning');
      return;
    }

    const payload = {
      user_id: session.user.id,
      request_message: document.getElementById('requestMessage').value.trim(),
      preferred_day: document.getElementById('preferredDay').value,
      preferred_time: document.getElementById('preferredTime').value,
      status: 'pending',
    };

    const { error } = await supabase.from('private_requests').insert(payload);
    if (error) {
      showToast(error.message, 'error');
      return;
    }

    enquireForm.reset();
    showToast('Your private session request has been sent.');
  });
}
