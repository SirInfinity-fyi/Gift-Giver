import json
import requests

MODEL = "qwen3.5:9b"  # run "ollama list" to see yours
URL = "http://localhost:11434/api/chat"

QUESTIONS = {
    "age": "How old are they? ",
    "relationship": "Who are they to you? ",
    "interests": "What do they like? ",
    "occasion": "What is the occasion? ",
    "budget": "What is your budget in USD? ",
}


def ask_questions():
    answers = {}
    for key, question in QUESTIONS.items():
        answer = input(question).strip()
        while not answer:
            answer = input(question).strip()
        answers[key] = answer
    return answers


def get_recommendations(answers):
    prompt = f"""Suggest 5 gifts for this person: {json.dumps(answers)}
Stay within the budget.
Reply only with JSON:
{{"gifts": [{{"name": "", "reason": "", "estimatedPrice": 0}}]}}"""

    response = requests.post(URL, json={
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "format": "json",
        "stream": False,
    }, timeout=120)
    response.raise_for_status()

    content = response.json()["message"]["content"]
    return json.loads(content)["gifts"]


def show_gifts(gifts):
    print("\nGift ideas:")
    for i, gift in enumerate(gifts, 1):
        print(f"{i}. {gift.get('name', 'Unknown')} (about ${gift.get('estimatedPrice', '?')})")
        print(f"   {gift.get('reason', '')}")


def main():
    print("GiftGiver - answer a few questions\n")
    answers = ask_questions()
    print("\nThinking...")

    try:
        show_gifts(get_recommendations(answers))
    except requests.exceptions.ConnectionError:
        print("Cannot connect to Ollama. Is it running?")
    except requests.exceptions.Timeout:
        print("The AI took too long. Try again.")
    except requests.exceptions.HTTPError as e:
        print("Ollama error:", e.response.text)
    except (ValueError, KeyError, TypeError, AttributeError):
        print("The AI gave a reply we could not read. Try again.")


if __name__ == "__main__":
    main()