# ProblemPulse - Layyah: English MongoDB Version

ProblemPulse is a community problem-reporting platform for Layyah. A visitor can use **Sign Up** or **Log In** from the header, homepage, or dashboard section. After signup or login, the report form opens. The member submits a problem with its location, the report starts as **Pending**, and the admin can accept, decline, mark it In Progress, mark it Solved, return it to Pending, or delete it.

This version saves member accounts, reports, status history, and admin changes in **MongoDB** through Mongoose.

## Important

- This project is ready to connect to MongoDB, but it is **not connected to your Atlas account yet**.
- You must create your own MongoDB Atlas cluster and put your connection string in your local `.env` file.
- Never share your MongoDB password, connection string, admin password, or `.env` file.
- Never upload `.env` to GitHub.
- GitHub Pages cannot run this backend. GitHub Pages only hosts static HTML, CSS, JavaScript, and images. It cannot run Node.js, login, the admin portal, or MongoDB saving.

## Project Structure

```text
ProblemPulse-English-MongoDB/
├── public/
│   ├── index.html
│   ├── signup.html
│   ├── login.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── css/
│   │   ├── style.css
│   │   └── app.css
│   ├── js/
│   │   ├── script.js
│   │   ├── fullstack.js
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   └── admin.js
│   └── images/
│       ├── community1.jpg
│       └── ... community40.jpg
├── server/
│   ├── app.js
│   ├── server.js
│   ├── config/db.js
│   ├── models/
│   │   ├── User.js
│   │   └── Report.js
│   ├── middleware/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── reports.js
│   │   └── admin.js
│   └── utils/
├── scripts/
│   ├── check-syntax.js
│   └── seed-admin.js
├── tests/
│   └── integration.test.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

The website uses exactly **40 images**, `community1.jpg` to `community40.jpg`, and each image is referenced once.

## Step 1: Create a Free MongoDB Atlas Cluster

1. Open MongoDB Atlas: <https://www.mongodb.com/atlas>
2. Sign in or create an account.
3. Create a project if Atlas asks.
4. Click **Create** or **Build a Database**.
5. Choose the **Free** cluster option, often called **M0**.
6. Choose a cloud provider and a region near Pakistan if available.
7. Create the cluster and wait until Atlas finishes.

## Step 2: Create a Database User

1. In Atlas, open **Database Access**.
2. Click **Add New Database User**.
3. Choose **Password** authentication.
4. Write a database username.
5. Create a strong database password.
6. Save the username and password safely. Do not send them to anyone.
7. Give the user read and write access to the database. For a student project, **Read and write to any database** is commonly used.
8. Click **Add User**.

This database password is not your Atlas website password and not your ProblemPulse admin password. Keep all three separate.

## Step 3: Allow Network Access

1. In Atlas, open **Network Access**.
2. Click **Add IP Address**.
3. For your own computer, choose **Add Current IP Address** if Atlas offers it.
4. Save and wait until the entry becomes active.

If your internet IP changes later, Atlas may block the connection again. Add the new current IP address in Network Access.

Do not use `0.0.0.0/0` unless you understand the risk. It allows connection attempts from any IP address, although the database username and password are still required.

## Step 4: Copy the Connection String

1. In Atlas, open **Database**.
2. Click **Connect** on your cluster.
3. Choose **Drivers** or **Connect your application**.
4. Choose **Node.js**.
5. Copy the connection string. It looks like this format:

```text
mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

6. In your real `.env` file only, replace `USERNAME` and `PASSWORD` with your database username and database password.
7. Add the database name `problempulse` after `.mongodb.net/`, like this format:

```text
mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/problempulse?retryWrites=true&w=majority
```

If your database password contains special characters such as `@`, `#`, `/`, `?`, or `:`, it may need URL encoding in the connection string. A simpler database password with letters and numbers avoids this problem, but it must still be strong and private.

## Step 5: Open the Project in VS Code

1. Extract `ProblemPulse-English-MongoDB.zip`.
2. Open VS Code.
3. Go to **File -> Open Folder**.
4. Select the complete `ProblemPulse-English-MongoDB` folder.
5. Open **Terminal -> New Terminal**.
6. Check that the terminal line ends with:

```text
ProblemPulse-English-MongoDB>
```

If it does not, use `cd` to enter the folder first.

## Step 6: Install Packages

On Daniel's Windows computer, PowerShell blocks `npm`, so use `npm.cmd`:

```powershell
npm.cmd install
```

Wait until installation finishes. Do not run `npm audit fix` just because npm mentions vulnerabilities.

## Step 7: Create Your `.env` File

In the VS Code terminal, run:

```powershell
Copy-Item .env.example .env
```

Open the new `.env` file and replace the example values:

```text
PORT=5000
NODE_ENV=development
MONGODB_URI=your-real-atlas-connection-string
JWT_SECRET=a-long-random-secret
ADMIN_NAME=ProblemPulse Admin
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=your-strong-admin-password
ADMIN_PHONE=
CLIENT_ORIGIN=
```

Rules:

- `MONGODB_URI` must be your real Atlas connection string.
- `JWT_SECRET` must be a long random value.
- `ADMIN_EMAIL` must be your real admin email.
- `ADMIN_PASSWORD` must be at least 10 characters.
- Save `.env` with **Ctrl + S**.
- Do not upload `.env` to GitHub.
- Do not screenshot `.env`.

## Step 8: Create the Admin Account in MongoDB

Run:

```powershell
npm.cmd run seed:admin
```

Success looks like:

```text
MongoDB connected.
Admin account is ready: your-admin-email@example.com
Log in on the website with this email and your ADMIN_PASSWORD.
```

This creates or updates the admin user in the MongoDB `users` collection.

## Step 9: Start the Website

Run:

```powershell
npm.cmd run dev
```

Success looks like:

```text
MongoDB connected.
ProblemPulse is running at http://localhost:5000
```

Open this address in your browser:

```text
http://localhost:5000
```

Keep the VS Code terminal open while using the website. Press **Ctrl + C** in the terminal when you want to stop the server.

## Step 10: Test the Complete Flow

1. Open `http://localhost:5000`.
2. Scroll to the **Dashboard** section.
3. Click **Sign Up**.
4. Create a member account with an email different from the admin email.
5. After signup, the report form should open.
6. Fill the report form:
   - Full name
   - Phone number
   - City: `Layyah`
   - Area / Neighbourhood
   - Nearby landmark or GPS/map pin
   - Problem type
   - Problem description
7. Click **Submit Report**.
8. Confirm the success message, Report ID, and **Pending** status.
9. Open **My Dashboard** and confirm the report is Pending.
10. Log out.
11. Log in with the admin email and admin password from `.env`.
12. Open **Admin Portal**.
13. Find the report and click **Accept**.
14. Log out as admin.
15. Log in as the member again.
16. Open **My Dashboard** and confirm the status is **Accepted**.

## MongoDB Collections

MongoDB creates collections automatically when data is saved:

- `users`: member and admin accounts. Passwords are saved only as bcrypt hashes, not plain text.
- `reports`: submitted reports, location, status, admin note, photo data if added, and status history.

In Atlas, open **Browse Collections** to see the `problempulse` database and its `users` and `reports` collections after seeding the admin and submitting a report.

## Useful Commands

```powershell
npm.cmd install
npm.cmd run seed:admin
npm.cmd run dev
npm.cmd start
npm.cmd run check
npm.cmd test
```

- `npm.cmd run dev`: start with nodemon for development.
- `npm.cmd start`: start without nodemon.
- `npm.cmd run check`: check JavaScript syntax.
- `npm.cmd test`: run integration tests with a temporary in-memory MongoDB. This test does not use your Atlas account.

## Troubleshooting

### `MONGODB_URI is missing`

Your `.env` file is missing, empty, or does not contain `MONGODB_URI`.

Fix:

1. Confirm `.env` exists in the project root, beside `package.json`.
2. Confirm it contains one line starting with `MONGODB_URI=`.
3. Save the file.
4. Run the command again from inside `ProblemPulse-English-MongoDB`.

### Bad auth / authentication failed

MongoDB rejected the database username or password.

Check:

- The username in `MONGODB_URI` is the **database user**, not your Atlas login email.
- The password in `MONGODB_URI` is the **database user password**.
- You replaced both `USERNAME` and `PASSWORD` placeholders.
- Special characters in the database password are URL-encoded, or reset the database user password to a strong letters-and-numbers password.
- The database user has read/write permission.

### IP whitelist / network access error

Atlas is blocking your computer's IP address.

Fix:

1. Open Atlas **Network Access**.
2. Click **Add IP Address**.
3. Add your current IP address.
4. Wait until it becomes active.
5. Run `npm.cmd run dev` again.

### `JWT_SECRET is missing or too short`

Open `.env` and set `JWT_SECRET` to a long random value, then save and restart the server.

### Admin account could not be created

Check:

- `ADMIN_EMAIL` is a real email, not `admin@example.com`.
- `ADMIN_PASSWORD` is at least 10 characters and not `change-this-password`.
- MongoDB connected successfully before the seed command.
- You are running the command inside `ProblemPulse-English-MongoDB`.

### Port 5000 is already in use / `EADDRINUSE`

Another server is already running on port 5000.

Fix options:

- Use the already-running website at `http://localhost:5000`.
- Stop the old terminal with **Ctrl + C**, then run `npm.cmd run dev` again.
- Or change `PORT=5000` in `.env` to another number such as `5001`, then open `http://localhost:5001`.

### `nodemon is not recognized`

Packages are not installed in this folder yet.

Run:

```powershell
npm.cmd install
```

Then run:

```powershell
npm.cmd run dev
```

### Website opens but login or report says `Failed to fetch`

The browser page is not connected to the Node server, or the server stopped.

Check:

- The VS Code terminal still shows the server running.
- You opened `http://localhost:5000`, not the HTML file directly.
- MongoDB connected without an error.
- Refresh the page with **Ctrl + F5**.

## GitHub Safety

Before uploading to GitHub, confirm these are **not** uploaded:

```text
.env
node_modules/
data/database.json
data/.jwt-secret
```

The `.gitignore` file lists these, but when uploading manually through the GitHub website, always check the file list yourself before pressing **Commit changes**.

## Honest Project Note

Dashboard figures, public problem cards, solved-issue records, testimonials, and some photos are project demo records. Member accounts and reports submitted through the form are saved in MongoDB with real status tracking. Do not present demo records or stock/demo photos as your team's verified real work.
