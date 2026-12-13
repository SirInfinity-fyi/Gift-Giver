# GiftGiver — Supabase Integration

## Overview

Supabase is a backend-as-a-service platform built around PostgreSQL. It provides a relational database, authentication, and APIs that allow applications to store and retrieve information without building an entire backend from scratch.

For GiftGiver, we plan to use Supabase as the central backend for storing user information, managing accounts, and organizing saved gift ideas. A shared database allows all team members to develop against the same data model.

## Individual Environment Setup

As part of the Setup and Initial Programming Assignment, we worked on establishing a connection between my local development environment and Supabase. The assignment required GitHub access, a shared central database, an IDE, and a demonstration of saving and retrieving database records through code.

Our initial setup used:

- Git and GitHub for version control and team collaboration.
- Visual Studio Code as the development environment.
- Python 3 with the Anaconda interpreter on macOS.
- The Supabase Python client library for database communication.
- A Python script named `supa.py` to interact with the database.

The initial script provided a menu for adding, showing, finding, updating, and deleting user records. This served as a foundation for testing database connectivity and understanding how GiftGiver can manage persistent data. The script is a development prototype rather than the final mobile application.

## Local Setup

Install the Supabase Python client in the same Python environment selected in VS Code:

```bash
python3 -m pip install supabase
```

If using the Anaconda interpreter from my initial setup, the equivalent command is:

```bash
/opt/anaconda3/bin/python -m pip install supabase
```

Select the corresponding Python interpreter in VS Code. Configure the Supabase project URL and publishable key using environment variables rather than hardcoding credentials.

```bash
export SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
export SUPABASE_KEY="YOUR_PUBLISHABLE_KEY"
```

The environment-variable names above are recommended conventions; the script must be configured to read them.

## Database Connection Example

The following is an illustrative connection example, not a copy of my original assignment code:

```python
import os
from supabase import create_client

url = os.environ["SUPABASE_URL"]
key = os.environ["SUPABASE_KEY"]
supabase = create_client(url, key)
```

Once connected, the client can send database requests through Supabase's API. Access depends on authentication and database security policies.

## CRUD Operations

CRUD stands for Create, Read, Update, and Delete. These are the fundamental operations that GiftGiver will use to manage application data.

| Operation | Database action | GiftGiver example |
| --- | --- | --- |
| Create | INSERT | Save a gift to a wishlist |
| Read | SELECT | Retrieve saved gifts |
| Update | UPDATE | Edit a user profile |
| Delete | DELETE | Remove a saved gift |

The initial Python menu provides a way to explore these operations before connecting them to the mobile interface. The assignment specifically requires demonstrating INSERT and SELECT operations.

## Planned Integration into GiftGiver

### User Authentication

We plan to incorporate Supabase Auth for account registration, login, logout, and session management. Supabase Auth will handle passwords rather than storing plaintext passwords in application tables.

### User Profiles

The database will store profile information associated with each authenticated user. Users will be able to retrieve and update their own profile information.

### Wishlist and Interested List

Users will be able to save gifts, retrieve saved items across sessions, and remove products they no longer want. Each saved item will be associated with the appropriate user account.

### Friends and Social Features

Supabase will store friend relationships and support access to wishlists according to the application's privacy rules.

### AI Recommendations and Product Discovery

GiftGiver will use external services to generate recommendations and retrieve product information. Supabase can store relevant saved product references and user preferences when needed. Supabase itself is not the recommendation engine.

### Notifications

The database can store notification records and read/unread status. Delivery of push notifications would require an additional delivery mechanism.

## Proposed Database Structure

The following is a proposed logical schema. Table names and fields should be aligned with the team's final database design.

| Table | Purpose |
| --- | --- |
| `profiles` | User profile information linked to Supabase Auth |
| `products` | Product references and selected product information |
| `wishlist_items` | Products saved to a user's wishlist |
| `interested_items` | Products a user is considering purchasing |
| `friendships` | Relationships between users |
| `notifications` | User notifications and read status |

Primary keys uniquely identify records. Foreign keys connect related records, such as a wishlist item to its owner and product. Unique constraints can prevent duplicate saved items.

## System Architecture

```mermaid
flowchart TD
    A[GiftGiver Mobile App] --> B[Supabase Client / API]
    B --> C[Supabase Auth]
    B --> D[PostgreSQL Database]
    A --> E[Backend Integration Layer]
    E --> F[AI Recommendation Service]
    E --> G[Product APIs]
```

For example, when a user saves a gift, the application sends a request to Supabase. Supabase checks the user's permissions and stores the record in PostgreSQL. When the user opens the wishlist again, the application retrieves the corresponding saved records.

## Security Considerations

- Enable Row Level Security (RLS) on application tables and define appropriate access policies.
- Allow users to access or modify private records only when authorized.
- Use Supabase Auth for identity and session management.
- Never expose secret or service-role keys in client code or GitHub.
- Keep sensitive credentials in environment variables and exclude local secret files from Git.
- Validate inputs and handle failed database requests without crashing the application.
- Use server-side integrations for external APIs requiring private credentials.

## Testing and Next Steps

- Verify that the local script can insert and retrieve test records.
- Confirm update and delete operations behave correctly.
- Coordinate the final database schema with the team.
- Configure authentication and RLS policies.
- Connect the mobile application's registration and login interfaces.
- Integrate profiles, wishlists, interested lists, and friend features.
- Test persistence across sessions and verify that users cannot access unauthorized records.

## Conclusion

Our initial Supabase setup establishes a foundation for GiftGiver's backend development. By connecting Python and VS Code to a central database, we can explore how application data is created, retrieved, updated, and deleted. Our next goal is to incorporate these database operations into GiftGiver's mobile interface and support secure, persistent user data throughout the application.

## Run Program:

command : python3 -m pip install supabase

- If it's already installed, you'll see Requirement already satisfied.

run command: python3 acountManager.py


