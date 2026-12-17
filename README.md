# GiftGiver

## Project Overview

GiftGiver is a mobile application designed to simplify the
process of finding, organizing, and selecting gifts for
friends, family members, and other recipients.

The application provides personalized gift recommendations
based on recipient information, interests, age, relationship,
occasion, and budget.

By combining AI-assisted recommendations, product discovery,
and wishlist management, GiftGiver aims to make gift shopping
more convenient, efficient, and personalized.

## Project Objectives

- Simplify the gift shopping experience.
- Reduce the time spent searching for appropriate gifts.
- Provide personalized gift recommendations using AI.
- Help users find gifts within their budget.
- Allow users to save and organize gift ideas.
- Support gift discovery through social features.

## Features

The following features represent the planned application scope.

### User Account Management
- Account registration and login
- User authentication
- Profile management
- Account settings

### Gift Discovery
- Search for gifts and products
- Browse gift recommendations
- Filter products based on preferences and budget
- View product descriptions, prices, ratings, and reviews

### AI-Assisted Recommendations
- Enter recipient information
- Specify interests, age, occasion, and budget
- Receive personalized gift suggestions

### Wishlist Management
- Add gifts to a personal wishlist
- View and manage saved gifts
- Remove unwanted gift ideas

### Social Features
- Add and manage friends
- View friends' wishlists
- Discover gift ideas for friends

### Interested List
- Save products that users are considering purchasing
- Organize potential gift purchases

### Store Information
- Discover nearby stores when supported
- View available pickup options
- Access external retailer information

### Notifications
- View application notifications
- Receive relevant gift-related updates

## System Architecture

GiftGiver is designed around a client-server architecture
that connects the mobile application to backend services,
a database, and external APIs.

| Component | Description |
|-----------|-------------|
| Mobile Application | Provides the user interface and navigation |
| Supabase | Handles authentication and application data |
| AI Service | Generates personalized gift recommendations |
| Product APIs | Provide external product and retailer information |
| Location Services | Support nearby store discovery |

## Technologies and Tools

- Supabase — Backend and database services
- PostgreSQL — Relational database
- REST APIs — External service communication
- AI API — Personalized gift recommendations
- Git — Version control
- GitHub — Repository and team collaboration
- Figma — UI/UX design and prototyping

## Application Workflow

1. The user creates an account or logs in.
2. The user searches for gifts or requests AI recommendations.
3. The user provides recipient preferences and a budget.
4. The application processes the provided information.
5. Relevant gift recommendations are displayed.
6. The user views product information.
7. The user saves gifts to a wishlist or interested list.
8. The user can explore purchasing options through retailers.

## Getting Started

The app is in the `frontend` folder and is built with React Native,
Expo, and Supabase. The working version for the demo is on the
**`demo`** branch.

### Prerequisites

- **Node.js** (LTS version) from [nodejs.org](https://nodejs.org)
- **Git** from [git-scm.com](https://git-scm.com)
- **VS Code** (recommended)

GitHub Codespaces already has Node.js and Git, so you can skip this
step if you use it.

### 1. Get the code

```bash
git clone https://github.com/SirInfinity-fyi/Gift-Giver.git
cd Gift-Giver
git checkout demo
```

If you already have the repo:

```bash
git fetch
git checkout demo
git pull
```

### 2. Add the Supabase settings (`.env`)

The app needs a `.env` file in the `frontend` folder to connect to
our Supabase project. This file is **not** on GitHub (it is listed in
`.gitignore`), so everyone has to make it once on their own computer
or Codespace.

**In VS Code:** right-click the `frontend` folder, choose **New File**,
name it exactly `.env`, and paste:

```
EXPO_PUBLIC_SUPABASE_URL=https://owqzvqsmommrpkyatxnw.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_XQDrLlj9NjYq7eLf_lXK4A_wgvISFAC
```

**In a terminal (Codespaces, Mac, or Linux):**

```bash
cd frontend
cat > .env << 'END'
EXPO_PUBLIC_SUPABASE_URL=https://owqzvqsmommrpkyatxnw.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_XQDrLlj9NjYq7eLf_lXK4A_wgvISFAC
END
```

> Don't create it in Notepad. It saves the file as `.env.txt`, which
> won't work.

This is Supabase's publishable key, which is meant to be used inside
the app. Our data is protected by Row Level Security in the database.
Never put the **secret** or **service_role** key in this file.

### 3. Install and run

```bash
cd frontend
npm install
npx expo start --clear
```

Press **w** to open the app in your browser at `http://localhost:8081`.
The output should include `env: load .env`.

**On GitHub Codespaces:** run `npx expo start --web` instead, then open
the **Ports** tab and click the globe icon next to port **8081**.

Run `npm install` again whenever you pull new changes, in case a new
package was added.

### 4. Using the app

1. The app opens on the **Login** page. Log in, or click
   **Create an account** to register.
2. After logging in you go to **Saved**, your wishlist.
3. **You** (bottom right) opens the **Friendlist**, and the gear icon
   there opens **Settings**, which has **Log out**.

To test friends and wishlists, use two accounts at once: one in a
normal browser window and one in an **incognito** window. Gmail
addresses with a `+` (for example `yourname+test1@gmail.com`) are an
easy way to make extra test accounts that still go to your inbox.

### Database setup

The tables, security rules, and functions for the FriendList and
WishList features are in `supabase/friendlist_wishlist.sql`. They are
already set up in our Supabase project. To set up a new Supabase
project, run that file in the Supabase **SQL Editor**.

### Troubleshooting

| Problem | Fix |
|---------|-----|
| `supabaseUrl is required` | The `.env` file is missing or not in the `frontend` folder. Create it (step 2) and restart with `npx expo start --clear`. |
| `Port 8081 is being used by another process` | An old copy is still running. Press **n**, run `pkill -f expo` (Mac/Linux/Codespaces) or close the old terminal (Windows), then start again. |
| `running scripts is disabled on this system` (Windows) | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then try again. |
| `Unmatched Route` page | Check the address for typos, for example `/register`, not `/regist`. |
| `Invalid login credentials` | Check the email and password. If the browser filled them in, retype them by hand. |
| Incognito asks for a GitHub sign-in (Codespaces) | The port is private. Sign in to GitHub once, or set the port to **Public** in the Ports tab for the demo. |
| Login says the email isn't confirmed | Click the confirmation link in the email Supabase sent. |

## Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | General responses within 1 second |
| Gift Search | Search results within 3 seconds |
| AI Recommendations | Recommendations within 5 seconds |
| Filtering | Filter results within 2 seconds |
| Security | Protect user credentials and private information |
| Reliability | Handle failed requests without crashing |
| Usability | Provide simple and intuitive navigation |

## Testing

GiftGiver's test specification covers five levels of testing:

- Unit Testing
- Module Testing
- Integration Testing
- System Testing
- Acceptance Testing

Testing is intended to evaluate functionality, performance,
security, reliability, and usability.

## Project Documentation

The project includes the following documentation:

- Software Requirements Specification (SRS)
- Software Design Document
- User Manual
- Developer Guide
- Application Prototype
- Test Specification

## Development Team

| Team Member |
|-------------|
| Thanh Huynh |
| Nguyen Nguyen |
| Benjamin Lopez |
| PJ Vallente |
| Jeffrey Nuno |

## Project Status

Under Development

GiftGiver is being developed as an academic software
engineering project. Features and integrations are subject
to change throughout the development process.

---

GiftGiver — Making gift shopping simpler, smarter,
and more personal.
