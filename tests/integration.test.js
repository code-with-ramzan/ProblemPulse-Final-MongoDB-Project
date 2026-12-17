process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-jwt';
process.env.ADMIN_NAME = 'Test Admin';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'AdminTest123';
process.env.ADMIN_PHONE = '03001234567';

const assert = require('assert');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

async function main() {
  const mongo = await MongoMemoryServer.create();
  try {
    await mongoose.connect(mongo.getUri('problempulse-english-mongodb-test'));
    const app = require('../server/app');
    const User = require('../server/models/User');
    const Report = require('../server/models/Report');
    const { seedAdminFromEnv } = require('../server/utils/seedAdmin');

    const health = await request(app).get('/api/health').expect(200);
    assert.strictEqual(health.body.database, 'mongodb-connected');

    for (const page of [
      '/',
      '/login.html',
      '/signup.html',
      '/dashboard.html',
      '/admin.html',
      '/css/style.css',
      '/css/app.css',
      '/js/script.js',
      '/js/fullstack.js',
      '/images/community1.jpg',
      '/images/community40.jpg',
    ]) {
      await request(app).get(page).expect(200);
    }

    const home = await request(app).get('/').expect(200);
    assert.match(home.text, /New visitor\? Start here\./);
    assert.match(home.text, /Sign Up to Report/);
    assert.match(home.text, /\/signup\.html\?next=%2F%23report/);
    assert.match(home.text, /\/login\.html\?next=%2F%23report/);

    const guestReport = await request(app)
      .post('/api/reports')
      .send({
        name: 'Guest',
        phone: '03001234567',
        city: 'Layyah',
        area: 'Eid Gah Area',
        landmark: 'School',
        type: 'Garbage and Cleaning',
        message: 'Garbage is lying near the school gate.',
      })
      .expect(401);
    assert.match(guestReport.body.message, /log in/i);

    const member = request.agent(app);
    const signup = await member
      .post('/api/auth/signup')
      .send({
        name: 'Test Member',
        email: 'member@test.local',
        phone: '03007654321',
        password: 'MemberTest123',
      })
      .expect(201);
    assert.strictEqual(signup.body.user.role, 'member');

    await member
      .post('/api/auth/signup')
      .send({ name: 'Duplicate', email: 'member@test.local', password: 'MemberTest123' })
      .expect(409);

    const me = await member.get('/api/auth/me').expect(200);
    assert.strictEqual(me.body.user.email, 'member@test.local');

    const created = await member
      .post('/api/reports')
      .send({
        name: 'Test Member',
        phone: '03007654321',
        city: 'Layyah',
        area: 'Eid Gah Area',
        landmark: 'In front of Government School',
        latitude: 30.968,
        longitude: 70.945,
        type: 'Garbage and Cleaning',
        message: 'A pile of garbage is lying in front of the school and cleaning is needed.',
        photoName: '',
        photoUrl: '',
      })
      .expect(201);
    assert.strictEqual(created.body.report.status, 'pending');
    assert.strictEqual(created.body.report.area, 'Eid Gah Area');
    assert.match(created.body.report.reportId, /^PP-\d{6}-\d{4}$/);
    const reportDbId = created.body.report.id;
    const reportId = created.body.report.reportId;

    const savedReport = await Report.findOne({ reportId }).lean();
    assert.ok(savedReport);
    assert.strictEqual(savedReport.area, 'Eid Gah Area');
    assert.strictEqual(savedReport.status, 'pending');
    assert.strictEqual(savedReport.statusHistory.length, 1);

    const mine = await member.get('/api/reports/mine').expect(200);
    assert.strictEqual(mine.body.reports.length, 1);
    assert.strictEqual(mine.body.reports[0].status, 'pending');

    await member.get('/api/admin/reports').expect(403);

    const other = request.agent(app);
    await other
      .post('/api/auth/signup')
      .send({
        name: 'Other Member',
        email: 'other@test.local',
        phone: '03001112223',
        password: 'OtherTest123',
      })
      .expect(201);
    await other.get('/api/reports/' + reportDbId).expect(403);
    const otherMine = await other.get('/api/reports/mine').expect(200);
    assert.strictEqual(otherMine.body.reports.length, 0);

    const tracked = await request(app).get('/api/reports/track/' + reportId).expect(200);
    assert.strictEqual(tracked.body.report.status, 'pending');
    assert.strictEqual(tracked.body.report.area, 'Eid Gah Area');
    assert.strictEqual(tracked.body.report.phone, undefined);
    assert.strictEqual(tracked.body.report.email, undefined);
    assert.strictEqual(tracked.body.report.name, undefined);

    const seeded = await seedAdminFromEnv();
    assert.strictEqual(seeded.role, 'admin');

    const admin = request.agent(app);
    const adminLogin = await admin
      .post('/api/auth/login')
      .send({ email: 'admin@test.local', password: 'AdminTest123' })
      .expect(200);
    assert.strictEqual(adminLogin.body.user.role, 'admin');

    const adminList = await admin
      .get('/api/admin/reports?status=pending&search=Eid')
      .expect(200);
    assert.strictEqual(adminList.body.reports.length, 1);
    assert.strictEqual(adminList.body.stats.pending, 1);
    assert.strictEqual(adminList.body.stats.total, 1);

    for (const status of ['accepted', 'in-progress', 'solved', 'rejected', 'pending']) {
      const updated = await admin
        .patch('/api/admin/reports/' + reportDbId + '/status')
        .send({ status, adminNote: 'Test note: ' + status })
        .expect(200);
      assert.strictEqual(updated.body.report.status, status);
    }

    const memberAfter = await member.get('/api/reports/mine').expect(200);
    assert.strictEqual(memberAfter.body.reports[0].status, 'pending');
    assert.ok(memberAfter.body.reports[0].statusHistory.length >= 6);

    const savedAfter = await Report.findOne({ reportId }).lean();
    assert.ok(savedAfter.statusHistory.length >= 6);

    await admin.delete('/api/admin/reports/' + reportDbId).expect(200);
    await request(app).get('/api/reports/track/' + reportId).expect(404);
    assert.strictEqual(await Report.countDocuments({ reportId }), 0);

    await member.post('/api/auth/logout').send({}).expect(200);
    await member.get('/api/auth/me').expect(401);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'member@test.local', password: 'wrong-password' })
      .expect(401);
    assert.match(badLogin.body.message, /incorrect/i);

    assert.strictEqual(await User.countDocuments({}), 3);
    assert.strictEqual(await Report.countDocuments({}), 0);

    console.log('Integration tests passed: MongoDB, auth, pending report, privacy, admin actions, delete, logout, and frontend assets.');
  } finally {
    await mongoose.disconnect();
    await mongo.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
