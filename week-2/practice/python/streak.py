# Phoenix's streak rule again, in Python. You don't need to run it. Read it next to phoenix/streak.ts.

from datetime import date, timedelta


def count_streak(sessions):
    streak = 0
    while studied_enough(sessions, days_ago(streak)):
        streak = streak + 1
    return streak


def studied_enough(sessions, day):
    minutes = 0
    for session in sessions:
        if session["day"] == day:
            minutes = minutes + session["minutes"]
    return minutes >= 10


def days_ago(count):
    return str(date.today() - timedelta(days=count))


sessions = [
    {"day": days_ago(0), "minutes": 25},
    {"day": days_ago(1), "minutes": 4},
    {"day": days_ago(1), "minutes": 6},
    {"day": days_ago(2), "minutes": 9},
]
print(count_streak(sessions))
