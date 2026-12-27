# Travel Angel ✈️

A travel planning and trip companion app, with plush aviation-themed seal and airplane mascots.

This is the **first runnable version**. It's built from the screens in the "Travel Angel prototype" Claude Design mockup:

- **Welcome** and **Travel basics**: home airport (search any city or airport), PTO days, budget, who's traveling
- **Home**: next trip, days away, quick tiles, and a calm pop-up if something changes with your trip (sample alerts for now)
- **Plan**: pick dates on a calendar, or let the app find the best holiday windows for your PTO, then see places that fit your budget. 41 popular places in **Domestic** and **International** tabs, plus a search for any destination
- **Budget**: set or open budget, with planned, booked and spent costs, splitting with travel buddies, and quick "log a purchase" buttons
- **Trip companion**: today's plan, pace, low-energy day, step-by-step guides (airport, transfer, hotel, return), disruption planner, trip recap
- **Flight search** (on the Plan screen): real flights through Duffel, or made-up sample flights until you add a key
- **My days**: your own plan for each day of the trip. **Locked** blocks (flights, tickets, reservations) never move; **flexible** blocks shift later to make room. Booked flights show up as locked blocks on their own
- **Find events**: a button on My days that opens a web search for things happening at your destination during your trip
- **Prep (Before you go)**: checklist, packing list, documents, phrase cards, emergency info, common scams
- **Add a flight I booked**: enter a flight you bought from an airline or another site, and the trip companion, prep, budget and alerts follow it
- **Comfort settings** (always free): your first name (optional, for friendlier greetings), simple mode, reduced motion, quiet interface, dark mode, high contrast, readable font, text size, reminders, travel preferences, plus export or delete your data. **"What the app does"** in Comfort settings lists every feature in plain words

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

Nothing here needs admin rights or Homebrew, so it works on a work Mac too.

### Step 1: Check Python and Git (one time only)

Most Macs already have these (they come with Apple's Command Line Tools). Check:

```bash
python3 --version
git --version
```

- If each prints a version number, you're set. **Python 3.9 or newer** works.
- If a box pops up offering to install **Command Line Tools**, click **Install**. On a work Mac this may need IT's OK.

### Step 2: Install Node.js without admin rights (one time only)

First check if you already have it:

```bash
node --version
```

If that prints **v18** or higher, skip to step 3. If it says `command not found`, install Node into your own home folder with **nvm**, which needs no admin password:

```bash
touch ~/.zshrc
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

**Close Terminal and open a new window**, then run:

```bash
nvm install --lts
node --version
```

### Step 3: Get the Travel Angel code (one time only)

**With GitHub Desktop (easiest):** choose **File → Clone Repository**, pick **travelangel**, and clone it into your home folder. To get updates later, open GitHub Desktop and click **Fetch origin**, then **Pull origin**.

**Or in Terminal:**

```bash
cd ~
git clone https://github.com/bioisaiahbusiness-bit/travelangel.git
```

Then go into the folder (if you cloned somewhere else, use that folder instead):

```bash
cd ~/travelangel
```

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
| `command not found: python3` | Redo step 1. |
| `command not found: npm`, `node` or `nvm` | Redo step 2, and remember to open a **new** Terminal window after installing nvm. |
| `TypeError: unsupported operand type(s) for \|` | Your copy of the code is older than the Python 3.9 fix. Pull the latest code (step 3), then run `./start-mac.sh` again. |
| `No such file or directory` when running `./start-mac.sh` | You're not in the travelangel folder. Run `cd ~/travelangel` (or wherever you cloned it) first. |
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

**Run the frontend tests** (the My days scheduling rules):

```bash
cd ~/travelangel/frontend
npm test
```

---

## Turning on real flight search (Duffel)

The Plan screen has a **Flights** card. Until you add a Duffel key, it shows **made-up sample flights** with a note saying so. Here's how to switch it to Duffel (free in test mode):

1. Go to **https://duffel.com** and create a free account.
2. In the Duffel dashboard, make sure **Test mode** is switched on (there's a toggle near the top).
3. Go to **Developers → Access tokens** and create a token. A test token starts with `duffel_test_`. Copy it.
4. Open the settings file. (`start-mac.sh` creates it the first time you run it.)
   ```bash
   cd ~/travelangel/backend
   open -e .env
   ```
5. Find the line `DUFFEL_API_KEY=` and paste your token right after the `=`, with no spaces or quotes:
   ```
   DUFFEL_API_KEY=duffel_test_abc123...
   ```
   Save and close the file.
6. Restart the app (Control + C in Terminal, then `./start-mac.sh`).

Now **Search flights** asks Duffel. In test mode the flights are pretend ones from "Duffel Airways", so you can try everything safely. A real (live) token is for later, when booking exists.

**How it works**

- **Your key stays secret.** It lives only in `backend/.env`, which is never uploaded to GitHub, and the app never sees it. The backend talks to Duffel for you.
- **Repeat searches are reused.** The same search (same airports, dates and travelers) reuses the saved result for 6 hours. That's fast, and it doesn't count against your daily searches.
- **Free plan:** 3 new flight searches a day. **Angel Plus:** unlimited. You can change both numbers in `backend/.env` (`FREE_DAILY_FLIGHT_SEARCHES` and `FLIGHT_CACHE_HOURS`).
- Airlines only sell about 11 months ahead, so trips further out show a message instead of flights.
- There's no booking or payment yet. It only searches.

## Flights you booked elsewhere, your name, and the logo

- **Add a flight I booked:** on the Home screen (under Next trip) or the Prep screen. Enter the airports, airline, flight number, date and times, plus a flight home if you have one. The confirmation code and price paid are optional. Saving makes it your **active trip**: dates, destination, budget (it uses your price paid), prep, packing, reservations and alerts all follow it.
- On **Prep → Your booked flights** you can switch which trip is active, stop using it, or remove it. On the Plan screen, "Plan a different trip instead" goes back to planning freely.
- **Your first name:** Comfort settings → "Your first name (optional)". It's used in greetings and alerts, like "Hi, Isaiah!". Leave it empty and the app says "Hi there, traveler!"
- **The Travel Angel logo** (top left) asks "Go to the welcome screen?" and then shows the opening screen. Nothing is deleted.

## My days, Find events and the feature list

- **My days** is the clock tab at the bottom. Pick a day, then add a block: give it a name, choose **Flexible** or **Locked**, and set a start and end time.
- **Flexible** blocks (a museum, a walk) move later on their own when you add something that overlaps. The app tells you what moved.
- **Locked** blocks (a concert ticket, a train) never move. If a new block would overlap one, the app says so and offers the next free time with a **Use** button.
- **Flights you booked** appear as locked blocks automatically. To change them, edit the booked flight (Prep → Your booked flights).
- **Find events (opens your browser)** searches Google for events in your destination during your dates. It sends only the city and dates. Add anything you like as a block.
- **What the app does:** Comfort settings (the sliders button, top right) → "What the app does" lists every feature. Press Done or Escape to close it.

## Home airport, destinations and trip alerts

- **Home airport:** in **Travel basics** (Comfort settings → Travel basics), tap a quick pick or type a city or code under "Fly from somewhere else?". Flight search and the sample price estimates start from it. Without a Duffel key the search covers about 130 major airports; with a key it covers every airport Duffel knows.
- **Destinations:** the Plan screen shows popular places in **Domestic** (U.S., including Puerto Rico and Hawaii) and **International** tabs. To go somewhere else, use "Or search any destination". Hotel and daily costs for searched places are typical estimates.
- **Sample prices** for flights are estimated from the distance between your home airport and the destination. Real prices come from **Search flights**.
- **Trip alerts:** when something changes with your trip, a pop-up appears on the Home screen. Choose **Review my plans** to open the disruption planner, **Remind me later** to hide it until you next open the app, or **Dismiss** to hide that alert for good. For now the alert is a pretend delay labeled "Sample alert". Real alerts need a flight-status service, which can be added later.

## Switching to PostgreSQL (when you're ready)

At first the app saves data in a simple file (`backend/travelangel.db`), so there's nothing to set up. When you want PostgreSQL:

1. Download and install **Postgres.app** from https://postgresapp.com. Open it and click **Initialize**. (Installing apps may need admin rights on a work Mac. The app works fine without PostgreSQL, so you can skip this.)
2. Make a database for Travel Angel:
   ```bash
   /Applications/Postgres.app/Contents/Versions/latest/bin/createdb travelangel
   ```
3. Tell the backend to use it:
   ```bash
   cd ~/travelangel/backend
   open -e .env
   ```
   (If it says the file doesn't exist, run `cp .env.example .env` first.)
   In the file that opens, delete the `#` at the start of the `DATABASE_URL=` line. Replace `YOUR_MAC_USERNAME` with your Mac username (run `whoami` in Terminal to see it). Save and close.
4. Restart the app (Control + C, then `./start-mac.sh`). It creates its tables automatically.

Data saved in the old file doesn't move over by itself. Use **Export my data** first if you want a copy.

---

## Safety protections (already on)

These protect the app once it's online. On your Mac you won't notice them.

- **Free search limit can't be dodged:** the 3 searches a day are counted by the backend, per traveler **and** per network address. "Delete my data" doesn't reset the count. A search that fails (for example, Duffel is down) doesn't use one up.
- **No double-counting tricks:** each search is counted in one database step, so two searches sent at the same moment can't both slip past the limit.
- **Rate limit:** one network address can make 240 requests a minute (change `RATE_LIMIT_PER_MINUTE` in `backend/.env`). After that it's asked to wait a minute.
- **Airport searches are saved for a day,** so typing the same city again doesn't call Duffel again.
- **Security headers** on every response, including one that stops other websites from showing Travel Angel inside their own pages (clickjacking).
- **When you put it online,** add these to `backend/.env` on the server:
  - `APP_ENV=production` turns off the `/docs` test pages and tells browsers to use HTTPS only.
  - `ALLOWED_ORIGINS=https://your-site.com` lists the only web addresses allowed to use the API.
  - If a hosting service sits in front of the app, start uvicorn with `--proxy-headers` so the limits see each visitor's real address.

Still needed before going online: accounts and sign-in, and a privacy policy and terms.

## Backend endpoints

| Method | Address | What it does |
|---|---|---|
| GET | `/api/health` | Checks the server is running |
| GET | `/api/reference` | Sample destinations, holidays, activities, phrase cards and plans |
| GET | `/api/profile` | Your saved settings, budget, checklists and plan (Free / Angel Plus) |
| PUT | `/api/profile` | Saves them (the app does this automatically) |
| GET | `/api/profile/export` | Downloads everything as a file |
| DELETE | `/api/profile` | Deletes everything |
| GET | `/api/flights/status` | Whether a Duffel key is set, and searches left today |
| POST | `/api/flights/search` | Searches flights (Duffel, the saved copy, or sample flights) |
| GET | `/api/airports/search?q=` | Finds airports by city or code (Duffel when a key is set, else the bundled list) |
| GET | `/api/trip/alerts` | Disruptions for your trip (sample alerts for now) |

---

## Plans: Free and Angel Plus

- Every account has a `plan` (`free` or `plus`). Everyone starts on Free.
- **Accessibility and comfort settings are always free.**
- The only Plus perk built so far is **unlimited flight searches** (Free gets 3 a day). The rest of Angel Plus, and its price, are still to be decided. The plan list is in `backend/app/sample_data.py` (`PLANS`). There's no payment yet.
- To try Plus yourself, there's no button yet. Change the `plan` value from `free` to `plus` in the `profiles` table of the database.

## Not built yet (shows a "coming soon" message)

These buttons from the mockup are placeholders for now:

- Invite a travel buddy
- Save a guide offline, Travel pack PDF, Add to calendar
- Insurance card photo, Send feedback
- Booking flights, and live hotel prices, weather and advisories (they need more travel APIs)
- Real disruption alerts: the pop-up uses a pretend delay labeled "Sample alert". A flight-status service can plug into `backend/app/alerts.py` later
- Accounts and sign-in (right now there's one local traveler)

## Where to change things

| To change… | Edit… |
|---|---|
| Destinations, holidays, activities, phrases, plans | `backend/app/sample_data.py` |
| The bundled airport list | `backend/app/airports.py` |
| My days screen and Find events | `frontend/src/screens/MyDays.jsx` |
| How blocks shift and clash (locked/flexible rules) | `frontend/src/schedule.js` (tests in `schedule.test.js`) |
| The "What the app does" list | `frontend/src/components/Features.jsx` (update it when features change) |
| Booked flights form | `frontend/src/components/BookedFlightForm.jsx` |
| Trip disruption alerts | `backend/app/alerts.py` (backend) and `frontend/src/components/AlertPopup.jsx` (the pop-up) |
| Planning math (best windows, budget, packing list) | `frontend/src/logic.js` |
| A screen | `frontend/src/screens/` (`Home.jsx`, `Plan.jsx`, `Budget.jsx`, `Trip.jsx`, `Prep.jsx`, `Settings.jsx`, …) |
| Colors and styles | `frontend/src/styles.css` |
| Mascot pictures | `frontend/public/art/` |
| Rate limit, security headers, online settings | `backend/app/security.py` |
| Counting free searches | `backend/app/usage.py` |
| Flight search | `backend/app/flights.py` (backend) and `frontend/src/components/FlightSearch.jsx` (the card) |
