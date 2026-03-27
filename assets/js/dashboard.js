import { supabase } from './supabase-config.js';
import { requireAuth, showToast } from './app.js';

async function loadDashboard() {
  const auth = await requireAuth();
  if (!auth) return;
  const { session, profile } = auth;

  document.querySelector('[data-dashboard-name]').textContent = profile?.full_name || 'Member';
  document.querySelector('[data-member-email]').textContent = profile?.email || session.user.email;

  const { data: memberships } = await supabase
    .from('memberships')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(1);

  const membership = memberships?.[0];
  document.querySelector('[data-membership-status]').textContent = membership?.status || 'No plan';
  document.querySelector('[data-membership-plan]').textContent = membership?.plan_name || 'Choose a plan';
  document.querySelector('[data-membership-plan]').classList.toggle('text-success', !!membership);

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false });

  const activeBookings = (bookings || []).filter((b) => b.booking_status === 'booked');
  document.querySelector('[data-booking-count]').textContent = activeBookings.length;
  document.querySelector('[data-next-class]').textContent = activeBookings[0]?.class_name || 'No class booked';
  document.querySelector('[data-next-slot]').textContent = activeBookings[0] ? `${activeBookings[0].class_day}, ${activeBookings[0].class_time}` : 'Book your next session';

  const list = document.getElementById('bookingList');
  list.innerHTML = '';

  if (!bookings?.length) {
    list.innerHTML = '<div class="booking-item"><p class="mb-0">No bookings yet. Head to the classes page to reserve your first session.</p></div>';
    return;
  }

  bookings.forEach((booking) => {
    const item = document.createElement('div');
    item.className = 'booking-item d-flex flex-column flex-md-row justify-content-between gap-3 align-items-md-center';
    item.innerHTML = `
      <div>
        <div class="fw-bold fs-5">${booking.class_name}</div>
        <div class="small-muted">${booking.class_day}, ${booking.class_time}</div>
        <div class="mt-2"><span class="status-pill ${booking.booking_status === 'booked' ? 'status-booked' : 'status-cancelled'}">${booking.booking_status}</span></div>
      </div>
      ${booking.booking_status === 'booked' ? `<button class="btn btn-outline-brand" data-cancel-booking="${booking.id}">Cancel</button>` : ''}
    `;
    list.appendChild(item);
  });

  document.querySelectorAll('[data-cancel-booking]').forEach((button) => {
    button.addEventListener('click', async () => {
      const id = Number(button.dataset.cancelBooking);
      const { error } = await supabase.from('bookings').update({ booking_status: 'cancelled' }).eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast('Booking cancelled.');
      loadDashboard();
    });
  });
}

window.addEventListener('DOMContentLoaded', loadDashboard);
