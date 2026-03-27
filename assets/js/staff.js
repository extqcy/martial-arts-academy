import { supabase } from './supabase-config.js';
import { requireAuth, showToast } from './app.js';

async function updateRequestStatus(id, status) {
  const { error } = await supabase.from('private_requests').update({ status }).eq('id', id);
  if (error) {
    showToast(error.message, 'error');
    return false;
  }
  showToast(`Request ${status}.`);
  return true;
}

async function markAttendance(sessionRecord, status, staffId) {
  const { error } = await supabase.from('attendance').insert({
    booking_id: sessionRecord.id,
    user_id: sessionRecord.user_id,
    class_name: sessionRecord.class_name,
    class_day: sessionRecord.class_day,
    class_time: sessionRecord.class_time,
    attendance_status: status,
    marked_by: staffId,
  });
  if (error) {
    showToast(error.message, 'error');
    return false;
  }
  showToast(`Attendance marked as ${status}.`);
  return true;
}

async function loadStaffPortal() {
  const auth = await requireAuth({ staffOnly: true });
  if (!auth) return;
  const { session, profile } = auth;
  document.querySelector('[data-staff-name]').textContent = profile?.full_name || profile?.email || 'Coach';

  const [{ data: bookings }, { data: requests }, { data: attendance }] = await Promise.all([
    supabase.from('bookings').select('*').order('created_at', { ascending: false }),
    supabase.from('private_requests').select('*').order('created_at', { ascending: false }),
    supabase.from('attendance').select('*').order('created_at', { ascending: false }),
  ]);

  const booked = (bookings || []).filter((b) => b.booking_status === 'booked');
  document.querySelector('[data-total-students]').textContent = booked.length;
  document.querySelector('[data-total-classes]').textContent = new Set(booked.map((b) => `${b.class_day}-${b.class_time}-${b.class_name}`)).size;
  document.querySelector('[data-total-requests]').textContent = (requests || []).filter((r) => r.status === 'pending').length;
  document.querySelector('[data-attendance-count]').textContent = (attendance || []).length;

  const upcomingWrap = document.getElementById('staffBookings');
  upcomingWrap.innerHTML = '';
  if (!booked.length) {
    upcomingWrap.innerHTML = '<div class="staff-session">No class bookings yet.</div>';
  } else {
    booked.slice(0, 8).forEach((record) => {
      const row = document.createElement('div');
      row.className = 'staff-session d-flex flex-column flex-lg-row justify-content-between gap-3 align-items-lg-center';
      row.innerHTML = `
        <div>
          <div class="fw-bold fs-5">${record.class_name}</div>
          <div class="small-muted">${record.class_day}, ${record.class_time}</div>
          <div class="small-muted">Member ID: ${record.user_id.slice(0, 8)}...</div>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-brand" data-attendance-id="${record.id}" data-attendance-status="present">Present</button>
          <button class="btn btn-outline-secondary" data-attendance-id="${record.id}" data-attendance-status="absent">Absent</button>
        </div>
      `;
      upcomingWrap.appendChild(row);
    });
  }

  document.querySelectorAll('[data-attendance-id]').forEach((button) => {
    button.addEventListener('click', async () => {
      const record = booked.find((b) => b.id === Number(button.dataset.attendanceId));
      if (!record) return;
      const ok = await markAttendance(record, button.dataset.attendanceStatus, session.user.id);
      if (ok) loadStaffPortal();
    });
  });

  const requestWrap = document.getElementById('privateRequestList');
  requestWrap.innerHTML = '';
  if (!requests?.length) {
    requestWrap.innerHTML = '<div class="request-item">No private session requests.</div>';
  } else {
    requests.slice(0, 8).forEach((request) => {
      const item = document.createElement('div');
      item.className = 'request-item d-flex flex-column flex-lg-row justify-content-between gap-3 align-items-lg-center';
      item.innerHTML = `
        <div>
          <div class="fw-bold fs-5">${request.request_message || 'Private session request'}</div>
          <div class="small-muted">${request.preferred_day || 'Flexible'} | ${request.preferred_time || 'Flexible'}</div>
          <div class="mt-2"><span class="status-pill status-${request.status}">${request.status}</span></div>
        </div>
        <div class="d-flex gap-2 ${request.status !== 'pending' ? 'd-none' : ''}">
          <button class="btn btn-outline-danger" data-request-id="${request.id}" data-request-status="declined">Decline</button>
          <button class="btn btn-brand" data-request-id="${request.id}" data-request-status="accepted">Accept</button>
        </div>
      `;
      requestWrap.appendChild(item);
    });
  }

  document.querySelectorAll('[data-request-id]').forEach((button) => {
    button.addEventListener('click', async () => {
      const ok = await updateRequestStatus(Number(button.dataset.requestId), button.dataset.requestStatus);
      if (ok) loadStaffPortal();
    });
  });
}

window.addEventListener('DOMContentLoaded', loadStaffPortal);
