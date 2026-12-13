from supabase import create_client

# Supabase connection
URL = "https://owqzvqsmommrpkyatxnw.supabase.co"
KEY = "sb_publishable_XQDrLlj9NjYq7eLf_lXK4A_wgvISFAC"

supabase = create_client(URL, KEY)
table = "Userdata"

def database_error(error):
    message = str(error)

    if "23505" in message:
        if "email" in message.lower():
            print("Error: This email is already being used!")

        elif "username" in message.lower():
            print("Error: This username is already being used!")

        else:
            print("Error: This information already exists!")

    else:
        print("Database error:", error)

# Add a user
def add_user(firstname, lastname, email, username):
    data = {
        "first_name": firstname,
        "last_name": lastname,
        "email": email,
        "username": username
    }

    response = supabase.table(table).insert(data).execute()
    print("User added!")


# Get all users
def get_users():
    response = supabase.table(table).select("*").execute()

    for user in response.data:
        print(user)


# Find a user
def find_user(username):
    response = (supabase.table(table).select("*").eq("username", username).execute())

    for user in response.data:
        print(user)


# Update a user
def update_user(username, new_email):
    response = (supabase.table(table).update({"email": new_email}).eq("username", username).execute())

    print("User updated!")


# Delete a user
def delete_user(username):
    response = (supabase.table(table).delete().eq("username", username).execute())

    print("User deleted!")


# Main program
while True:

    print("\n--- SUPABASE DATABASE ---")
    print("1. Add User")
    print("2. Show All Users")
    print("3. Find User")
    print("4. Update User")
    print("5. Delete User")
    print("6. Exit")

    choice = input("Choose: ")

    try:
        if choice == "1":
            firstname = input("first Name: ")
            lastname = input("Last Name: ")
            username = input("Username: ")
            email = input("Email: ")

            add_user(firstname, lastname, email, username)

        elif choice == "2":
            get_users()

        elif choice == "3":
            username = input("Username: ")
            find_user(username)

        elif choice == "4":
            username = input("Username: ")
            email = input("New email: ")

            update_user(username, email)

        elif choice == "5":
            username = input("Username: ")
            delete_user(username)

        elif choice == "6":
            break

        else:
            print("Invalid choice!")

    except Exception as error:
        database_error(error)
