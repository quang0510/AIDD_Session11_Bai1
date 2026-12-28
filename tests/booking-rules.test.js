import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('C1: chặn đặt trùng giờ', async () => {
  const first = await app.book({date: '2099-03-02', startTime: '09:00', endTime: '10:00'});
  assert.equal(first.status, 201);

  const conflict = await app.book({date: '2099-03-02', startTime: '09:30', endTime: '10:30'});
  assert.equal(conflict.status, 409);

  const bookings = (await app.listBookings()).filter((item) => item.date === '2099-03-02');
  assert.equal(bookings.length, 1);
  assert.equal(bookings[0].startTime, '09:00');
  assert.equal(bookings[0].endTime, '10:00');
  assert.equal(bookings[0].status, 'booked');
});

test('C2: thiếu nội dung thì từ chối', async () => {
  const response = await app.book({date: '2099-03-03', title: ''});
  assert.equal(response.status, 400);

  const bookings = (await app.listBookings()).filter((item) => item.date === '2099-03-03');
  assert.equal(bookings.length, 0);
});

test('C3: không cho lặp quá 12 tuần', async () => {
  const beforeCount = (await app.listBookings()).length;
  const response = await app.book({date: '2099-03-04', repeatWeekly: true, weeks: 13});
  assert.equal(response.status, 400);

  const afterCount = (await app.listBookings()).length;
  assert.equal(afterCount, beforeCount);
});

test('C4: hai lịch liền kề đều được nhận', async () => {
  const first = await app.book({date: '2099-03-05', startTime: '09:00', endTime: '10:00'});
  assert.equal(first.status, 201);

  const second = await app.book({date: '2099-03-05', startTime: '10:00', endTime: '11:00'});
  assert.equal(second.status, 201);

  const bookings = (await app.listBookings()).filter((item) => item.date === '2099-03-05');
  assert.equal(bookings.length, 2);
  assert.equal(bookings[0].startTime, '09:00');
  assert.equal(bookings[0].endTime, '10:00');
  assert.equal(bookings[1].startTime, '10:00');
  assert.equal(bookings[1].endTime, '11:00');
});
