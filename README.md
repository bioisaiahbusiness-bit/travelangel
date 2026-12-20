# Travel Angel ✈️

A travel planning and trip companion app, with plush aviation-themed seal and airplane mascots.

This is the **first runnable version**. It's built from the screens in the "Travel Angel prototype" Claude Design mockup:

- **Welcome** and **Travel basics** (home airport, PTO days, budget, who's traveling)
- **Home**: next trip, days away, quick tiles
- **Plan**: pick dates on a calendar, or let the app find the best holiday windows for your PTO, then see places that fit your budget
- **Budget**: set or open budget, with planned, booked and spent costs, splitting with travel buddies, and quick "log a purchase" buttons
- **Trip companion**: today's plan, pace, low-energy day, step-by-step guides (airport, transfer, hotel, return), disruption planner, trip recap
- **Prep (Before you go)**: checklist, packing list, documents, phrase cards, emergency info, common scams
- **Comfort settings** (always free): simple mode, reduced motion, quiet interface, dark mode, high contrast, readable font, text size, reminders, travel preferences, plus export or delete your data

Your choices are **saved by the backend** in a database, so they're still there when you close and reopen the app.

> All prices, places and trip details are **sample data**. Text in `[BRACKETS]` (like `[HOSPITAL NAME]`) marks spots where real info still needs to go in.

---

## How it's built

| Part | What it uses | Folder |
|---|---|---|
| Frontend (what you see) | React + JavaScript, run with Vite | `frontend/` |
| Backend (saves your data) | Python + FastAPI | `backend/` |
| Database | SQLite file to start; PostgreSQL when you're ready | `backend/travelangel.db` |

The original prototype file is kept in `docs/prototype/Main.dc.html` for reference.

---

## Run it on your Mac (step by step)

You'll use the **Terminal** app. To open it: press **Command (⌘) + Space**, type **Terminal**, and press **Return**.

In the steps below, copy each grey box, paste it into Terminal (⌘ + V), and press **Return**.

### Step 1: Install Homebrew (one time only)

Homebrew is a free tool that installs other developer tools for you.

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

- It may ask for your **Mac password**. When you type it, nothing shows on screen. That's normal. Type it and press Return.
- When it finishes, it may print **"Next steps"** with two or three commands. Copy and run those too (they let Terminal find Homebrew).
- Check it worked: `brew --version` should print a version number.

### Step 2: Install Python, Node.js and Git (one time only)

```bash
brew install python node git
```

Check they worked (each should print a version number):

```bash
python3 --version
node --version
git --version
```

### Step 3: Download the Travel Angel code (one time only)

This puts a `travelangel` folder in your home folder:

```bash
cd ~
git clone https://github.com/bioisaiahbusiness-bit/travelangel.git
cd travelangel
```

If GitHub asks you to sign in, follow its prompts. (The repo is private, so it needs your account.)

> Your newest code may be on a branch other than `main`. To see branches: `git branch -a`. To switch: `git checkout BRANCH-NAME`.

### Step 4: Start the app

From inside the `travelangel` folder:

```bash
./start-mac.sh
```

The first time, this takes a minute or two while it downloads what the app needs. Then your browser opens **http://localhost:5173** with Travel Angel in it. 🎉

- **Leave the Terminal window open** while you use the app.
- **To stop the app:** click on the Terminal window and press **Control + C**.

### Every time after that

Open Terminal and run:

```bash
cd ~/travelangel
./start-mac.sh
```

---

## If something goes wrong

| What you see | What to do |
|---|---|
| `permission denied: ./start-mac.sh` | Run `chmod +x start-mac.sh`, then try again. |
| `command not found: brew` | Close Terminal, open a new one, and try again. If it still fails, rerun the "Next steps" commands Homebrew printed in step 1. |
| `command not found: python3` or `npm` | Redo step 2. |
| The app says **"Can't reach the backend"** | The Python part isn't running. Stop with Control + C and run `./start-mac.sh` again. Look in Terminal for red error text. |
| `Address already in use` | The app is already running in another Terminal window. Close that window, or restart your Mac. |
| You want a fresh start with no saved data | In the app, go to **Comfort settings → Delete all my data**. |

---

## Running the two parts by hand (optional)

`start-mac.sh` does all of this for you. If you'd like to see each piece, use **two Terminal windows**.

**Window 1: backend**

```bash
cd ~/travelangel/backend
python3 -m venv .venv            # one time: makes a private Python space for this project
source .venv/bin/activate        # turns it on (your prompt will show "(.venv)")
pip install -r requirements.txt  # one time, and again if requirements change
uvicorn app.main:app --reload
```

Then open **http://localhost:8000/docs** to see and try every backend endpoint.

**Window 2: frontend**

```bash
cd ~/travelangel/frontend
npm install      # one time, and again if package.json changes
npm run dev
```

Then open **http://localhost:5173**.

**Run the backend tests:**

```bash
cd ~/travelangel/backend
source .venv/bin/activate
pytest
```

---

## Switching to PostgreSQL (when you're ready)

At first the app saves data in a simple file (`backend/travelangel.db`), so there's nothing to set up. When you want PostgreSQL:

1. Download and install **Postgres.app** from https://postgresapp.com. Open it and click **Initialize**.
2. Make a database for Travel Angel:
   ```bash
   /Applications/Postgres.app/Contents/Versions/latest/bin/createdb travelangel
   ```
3. Tell the backend to use it:
   ```bash
   cd ~/travelangel/backend
   cp .env.example .env
   open -e .env
   ```
   In the file that opens, delete the `#` at the start of the `DATABASE_URL=` line. Replace `YOUR_MAC_USERNAME` with your Mac username (run `whoami` in Terminal to see it). Save and close.
4. Restart the app (Control + C, then `./start-mac.sh`). It creates its tables automatically.

Data saved in the old file doesn't move over by itself. Use **Export my data** first if you want a copy.

---

## Backend endpoints

| Method | Address | What it does |
|---|---|---|
| GET | `/api/health` | Checks the server is running |
| GET | `/api/reference` | Sample destinations, holidays, activities, phrase cards and plans |
| GET | `/api/profile` | Your saved settings, budget, checklists and plan (Free / Angel Plus) |
| PUT | `/api/profile` | Saves them (the app does this automatically) |
| GET | `/api/profile/export` | Downloads everything as a file |
| DELETE | `/api/profile` | Deletes everything |

---

## Plans: Free and Angel Plus

- Every account has a `plan` (`free` or `plus`). Everyone starts on Free.
- **Accessibility and comfort settings are always free.**
- Which features go into Angel Plus, and its price, are still to be decided. The plan list is in `backend/app/sample_data.py` (`PLANS`). Nothing is locked behind Plus yet, and there's no payment yet.

## Not built yet (shows a "coming soon" message)

These buttons from the mockup are placeholders for now:

- Invite a travel buddy
- Save a guide offline, Travel pack PDF, Add to calendar
- Insurance card photo, Send feedback
- Live prices, weather and advisories (they need real travel APIs)
- Accounts and sign-in (right now there's one local traveler)

## Where to change things

| To change… | Edit… |
|---|---|
| Destinations, holidays, activities, phrases, plans | `backend/app/sample_data.py` |
| Planning math (best windows, budget, packing list) | `frontend/src/logic.js` |
| A screen | `frontend/src/screens/` (`Home.jsx`, `Plan.jsx`, `Budget.jsx`, `Trip.jsx`, `Prep.jsx`, `Settings.jsx`, …) |
| Colors and styles | `frontend/src/styles.css` |
| Mascot pictures | `frontend/public/art/` |
