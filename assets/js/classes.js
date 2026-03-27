import { supabase } from './supabase-config.js';
import { getSession, showToast } from './app.js';

const bookingButtons = document.querySelectorAll('[data-book-class]');

bookingButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    const session = await getSession();
    if (!session?.user) {
      showToast('Please sign in to book a class.', 'warning');
      setTimeout(() => (window.location.href = 'login.html'), 700);
      return;
    }

    const payload = {
      user_id: session.user.id,
      class_name: button.dataset.class,
      class_day: button.dataset.day,
      class_time: button.dataset.time,
      booking_status: 'booked',
    };

    const { error } = await supabase.from('bookings').insert(payload);
    if (error) {
      showToast(error.message, 'error');
      return;
    }

    showToast(`${payload.class_name} booked for ${payload.class_day} at ${payload.class_time}.`);
  });
});
