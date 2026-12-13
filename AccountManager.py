from supabase import create_client

# Supabase connection
URL = "https://owqzvqsmommrpkyatxnw.supabase.co"
KEY = "sb_publishable_XQDrLlj9NjYq7eLf_lXK4A_wgvISFAC"

supabase = create_client(URL, KEY)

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

def register_user():

    print("\n--- REGISTER ---")


    email = input("Email: ")
    password = input("Password: ")
    firstname = input("First Name: ")
    lastname = input("Last Name: ")
    username = input("Username: ")

    try:
        response = supabase.auth.sign_up({
            "email": email,
            "password": password,
            "options": {
                "data": {
                    "first_name": firstname,
                    "last_name": lastname,
                    "username": username
                }
            }
        })

        if response.user:
            print("Account created successfully!")
            print("User ID:", response.user.id)
            print("Profile will be created automatically.")

            if response.session:
                print("User is logged in.")
            else:
                print("Please confirm your email.")

    except Exception as e:
        print("Registration failed:", e)


def login():
    print("\n--- LOGIN ---")

    email = input("Email: ")
    password = input("Password: ")

    try:
        response = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })

        print("Login successful!")
        print("User ID:", response.user.id)
        print("Email:", response.user.email)

    except Exception as e:
        database_error(e)
        print("Login failed:", e)


def password_recovery():
    print("\n--- PASSWORD RECOVERY ---")

    email = input("Enter your email: ")

    try:
        supabase.auth.reset_password_for_email(email)

        print("Password recovery email sent!")
        print("Check your inbox for the reset link.")

    except Exception as e:
        database_error(e)
        print("Password recovery failed:", e)


def update_password():
    print("\n--- UPDATE PASSWORD ---")

    password = input("Enter new password: ")
    confirm = input("Confirm new password: ")

    if password != confirm:
        print("Passwords do not match!")
        return

    try:
        supabase.auth.update_user({
            "password": password
        })

        print("Password updated successfully!")

    except Exception as e:
        database_error(e)
        print("Password update failed:", e)


def logout():
    try:
        supabase.auth.sign_out()
        print("Logged out successfully!")
    except Exception as e:
        database_error(e)
        print("Logout failed:", e)


def menu():
    while True:
        print("\n===== SUPABASE AUTH TESTER =====")
        print("1. Sign Up")
        print("2. Login")
        print("3. Password Recovery")
        print("4. Update Password")
        print("5. Logout")
        print("6. Exit")
        
        choice = input("Choose an option: ")

        if choice == "1":
            register_user()
        elif choice == "2":
            login()
        elif choice == "3":
            password_recovery()
        elif choice == "4":
            update_password()
        elif choice == "5":
            logout()
        elif choice == "6":
            print("Goodbye!")
            break
        else:
            print("Invalid option!")
        


if __name__ == "__main__":
    menu()