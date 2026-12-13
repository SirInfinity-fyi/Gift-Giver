"""
GiftGiver - FriendList (UC #9) and WishList (UC #10)
Author: Thanh Huynh

Menu program for testing friends and wishlists against our Supabase database.
You log in first, because the database only lets each user see and change
their own data (Row Level Security).

Needs the tables from friendlist_wishlist.sql (friendships, wishlist_items).
Run: python3 FriendWishlistManager.py
"""

from supabase import create_client

# Supabase connection (same project as AccountManager.py)
URL = "https://owqzvqsmommrpkyatxnw.supabase.co"
KEY = "sb_publishable_XQDrLlj9NjYq7eLf_lXK4A_wgvISFAC"

supabase = create_client(URL, KEY)

CATEGORIES = ["Clothes", "Accessories", "Home", "Other"]
current_user = None  # set after login


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def database_error(error):
    code = getattr(error, "code", None) or ""
    message = str(error)

    if code == "23505" or "23505" in message:
        print("Error: This already exists!")
    elif code == "42501" or "row-level security" in message.lower():
        print("Error: You don't have permission to do that.")
    else:
        print("Database error:", message)


def ask(prompt, required=True):
    while True:
        value = input(prompt).strip()
        if value or not required:
            return value
        print("This can't be empty.")


def ask_price():
    while True:
        value = input("Price (press Enter to skip): ").strip()
        if not value:
            return None
        try:
            price = round(float(value), 2)
            if price < 0:
                raise ValueError
            return price
        except ValueError:
            print("Price must be a number of 0 or more, like 24.99.")


def ask_category():
    print("Categories:", ", ".join(f"{i + 1}. {c}" for i, c in enumerate(CATEGORIES)))
    choice = input("Choose a category (press Enter for Other): ").strip()
    if choice.isdigit() and 1 <= int(choice) <= len(CATEGORIES):
        return CATEGORIES[int(choice) - 1]
    return "Other"


def format_price(price):
    return "Price unavailable" if price is None else f"${float(price):.2f}"


def friend_name(row):
    return row.get("username") or row.get("full_name") or "GiftGiver user"


def print_items(items):
    if not items:
        print("No gifts saved yet.")
        return
    for item in items:
        line = f"[{item['id']}] {item['name']} - {format_price(item['price'])} ({item['category']})"
        if item.get("store"):
            line += f" at {item['store']}"
        print(line)
        if item.get("note"):
            print(f"      Note: {item['note']}")


def get_friends():
    return supabase.rpc("get_friends").execute().data or []


# ---------------------------------------------------------------------------
# Login
# ---------------------------------------------------------------------------
def login():
    global current_user
    print("\n--- LOGIN ---")
    email = ask("Email: ")
    password = ask("Password: ")

    try:
        response = supabase.auth.sign_in_with_password({"email": email, "password": password})
        current_user = response.user
        print("Login successful! Logged in as", current_user.email)
    except Exception as e:
        print("Login failed:", e)


def logout():
    global current_user
    try:
        supabase.auth.sign_out()
    except Exception:
        pass
    current_user = None
    print("Logged out.")


# ---------------------------------------------------------------------------
# Wishlist (UC #10)
# ---------------------------------------------------------------------------
def show_my_wishlist():
    print("\n--- MY WISHLIST ---")
    category = ask_category_filter()
    query = (
        supabase.table("wishlist_items")
        .select("*")
        .eq("user_id", current_user.id)
        .order("created_at", desc=True)
    )
    if category:
        query = query.eq("category", category)
    print_items(query.execute().data)


def ask_category_filter():
    print("Filter: 0. All wishes, " + ", ".join(f"{i + 1}. {c}" for i, c in enumerate(CATEGORIES)))
    choice = input("Choose (press Enter for All): ").strip()
    if choice.isdigit() and 1 <= int(choice) <= len(CATEGORIES):
        return CATEGORIES[int(choice) - 1]
    return None


def add_to_wishlist():
    print("\n--- ADD A GIFT ---")
    name = ask("Gift name: ")
    price = ask_price()
    store = ask("Store (press Enter to skip): ", required=False)
    note = ask("Note for friends (press Enter to skip): ", required=False)
    if len(note) > 200:
        print("Notes can be up to 200 characters.")
        return
    category = ask_category()

    data = {"name": name, "price": price, "category": category,
            "store": store or None, "note": note or None}
    # user_id is filled in by the database from the logged-in user.
    supabase.table("wishlist_items").insert(data).execute()
    print(f'"{name}" was added to your wishlist!')


def edit_wishlist_item():
    print("\n--- EDIT A GIFT ---")
    item_id = ask("Gift ID (shown in [ ] on your wishlist): ")
    note = ask("New note (press Enter to clear it): ", required=False)
    category = ask_category()

    response = (
        supabase.table("wishlist_items")
        .update({"note": note or None, "category": category})
        .eq("id", item_id)
        .eq("user_id", current_user.id)
        .execute()
    )
    print("Gift updated!" if response.data else "No gift with that ID on your wishlist.")


def remove_from_wishlist():
    print("\n--- REMOVE A GIFT ---")
    item_id = ask("Gift ID (shown in [ ] on your wishlist): ")
    if input("Are you sure? (y/n): ").strip().lower() != "y":
        print("Cancelled.")
        return

    response = (
        supabase.table("wishlist_items")
        .delete()
        .eq("id", item_id)
        .eq("user_id", current_user.id)
        .execute()
    )
    print("Gift removed!" if response.data else "No gift with that ID on your wishlist.")


def set_sharing():
    print("\n--- WISHLIST PRIVACY ---")
    current = (
        supabase.table("profiles").select("wishlist_visibility")
        .eq("id", current_user.id).single().execute().data["wishlist_visibility"]
    )
    print("Right now your wishlist is:",
          "shared with friends" if current == "friends" else "private")
    choice = input("1. Share with friends  2. Make private  (Enter to keep): ").strip()
    if choice not in ("1", "2"):
        print("No change.")
        return

    visibility = "friends" if choice == "1" else "private"
    supabase.table("profiles").update({"wishlist_visibility": visibility}) \
        .eq("id", current_user.id).execute()
    print("Your wishlist is now", "shared with friends." if visibility == "friends" else "private.")


# ---------------------------------------------------------------------------
# Friends (UC #9)
# ---------------------------------------------------------------------------
def show_friends():
    print("\n--- MY FRIENDS ---")
    friends = get_friends()

    accepted = [f for f in friends if f["status"] == "accepted"]
    incoming = [f for f in friends if f["status"] == "pending" and f["incoming"]]
    outgoing = [f for f in friends if f["status"] == "pending" and not f["incoming"]]

    print(f"Friends ({len(accepted)}):")
    for f in accepted:
        wishlist = "View wishlist" if f["wishlist_visible"] else "Unavailable"
        print(f"  {friend_name(f)}  -  {wishlist}")
    if not accepted:
        print("  No friends yet.")

    if incoming:
        print(f"Requests for you ({len(incoming)}):")
        for f in incoming:
            print(f"  {friend_name(f)}")
    if outgoing:
        print("Requests you sent:")
        for f in outgoing:
            print(f"  {friend_name(f)} (pending)")


def search_and_add_friend():
    print("\n--- ADD A FRIEND ---")
    query = ask("Search by username or name (at least 2 letters): ")
    results = supabase.rpc("search_profiles", {"query": query}).execute().data or []

    if not results:
        print("No one found.")
        return

    for i, person in enumerate(results, 1):
        print(f"{i}. {friend_name(person)}")
    choice = input("Who do you want to add? (number, or Enter to cancel): ").strip()
    if not (choice.isdigit() and 1 <= int(choice) <= len(results)):
        print("Cancelled.")
        return

    person = results[int(choice) - 1]
    supabase.table("friendships").insert(
        {"requester_id": current_user.id, "addressee_id": person["id"]}
    ).execute()
    print(f"Friend request sent to {friend_name(person)}!")


def pick_friend(rows, prompt):
    if not rows:
        return None
    for i, f in enumerate(rows, 1):
        print(f"{i}. {friend_name(f)}")
    choice = input(prompt).strip()
    if choice.isdigit() and 1 <= int(choice) <= len(rows):
        return rows[int(choice) - 1]
    print("Cancelled.")
    return None


def answer_requests():
    print("\n--- FRIEND REQUESTS ---")
    incoming = [f for f in get_friends() if f["status"] == "pending" and f["incoming"]]
    if not incoming:
        print("No requests right now.")
        return

    f = pick_friend(incoming, "Choose a request (number, or Enter to cancel): ")
    if not f:
        return
    action = input("1. Accept  2. Decline: ").strip()
    if action == "1":
        supabase.table("friendships").update({"status": "accepted"}) \
            .eq("id", f["friendship_id"]).execute()
        print(f"You and {friend_name(f)} are now friends!")
    elif action == "2":
        supabase.table("friendships").delete().eq("id", f["friendship_id"]).execute()
        print("Request declined.")
    else:
        print("Cancelled.")


def remove_friend():
    print("\n--- REMOVE A FRIEND ---")
    friends = [f for f in get_friends() if f["status"] == "accepted"]
    if not friends:
        print("You don't have any friends to remove.")
        return

    f = pick_friend(friends, "Who do you want to remove? (number, or Enter to cancel): ")
    if f and input(f"Remove {friend_name(f)}? (y/n): ").strip().lower() == "y":
        supabase.table("friendships").delete().eq("id", f["friendship_id"]).execute()
        print(f"{friend_name(f)} was removed from your friends.")


def view_friend_wishlist():
    print("\n--- A FRIEND'S WISHLIST ---")
    friends = [f for f in get_friends() if f["status"] == "accepted"]
    if not friends:
        print("You don't have any friends yet.")
        return

    f = pick_friend(friends, "Whose wishlist? (number, or Enter to cancel): ")
    if not f:
        return
    if not f["wishlist_visible"]:
        print(f"{friend_name(f)}'s wishlist is unavailable (they keep it private).")
        return

    items = (
        supabase.table("wishlist_items").select("*")
        .eq("user_id", f["friend_id"]).order("created_at", desc=True).execute().data
    )
    print(f"\n{friend_name(f)}'s wishlist:")
    print_items(items)
    if not items:
        return

    item_id = input("Save one to your wishlist? Enter its ID (or Enter to skip): ").strip()
    item = next((i for i in items if str(i["id"]) == item_id), None)
    if item:
        copy = {k: item[k] for k in ("name", "price", "category", "store", "image_url", "product_url")}
        supabase.table("wishlist_items").insert(copy).execute()
        print(f'"{item["name"]}" was added to your wishlist!')


# ---------------------------------------------------------------------------
# Menu
# ---------------------------------------------------------------------------
ACTIONS = {
    "1": show_my_wishlist,
    "2": add_to_wishlist,
    "3": edit_wishlist_item,
    "4": remove_from_wishlist,
    "5": set_sharing,
    "6": show_friends,
    "7": search_and_add_friend,
    "8": answer_requests,
    "9": view_friend_wishlist,
    "10": remove_friend,
}


def menu():
    while True:
        if current_user is None:
            print("\n===== GIFTGIVER FRIENDS & WISHLIST =====")
            print("1. Login")
            print("2. Exit")
            choice = input("Choose an option: ").strip()
            if choice == "1":
                login()
            elif choice == "2":
                print("Goodbye!")
                break
            else:
                print("Invalid option!")
            continue

        print(f"\n===== GIFTGIVER ({current_user.email}) =====")
        print("WISHLIST")
        print(" 1. Show my wishlist")
        print(" 2. Add a gift")
        print(" 3. Edit a gift")
        print(" 4. Remove a gift")
        print(" 5. Share or hide my wishlist")
        print("FRIENDS")
        print(" 6. Show my friends")
        print(" 7. Add a friend")
        print(" 8. Answer friend requests")
        print(" 9. View a friend's wishlist")
        print("10. Remove a friend")
        print("11. Logout")
        print("12. Exit")

        choice = input("Choose an option: ").strip()
        if choice == "11":
            logout()
        elif choice == "12":
            print("Goodbye!")
            break
        elif choice in ACTIONS:
            try:
                ACTIONS[choice]()
            except Exception as e:
                database_error(e)
        else:
            print("Invalid option!")


if __name__ == "__main__":
    menu()
