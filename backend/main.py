from fastapi import FastAPI, Depends, HTTPException
from auth import require_user
from pydantic import BaseModel
import os
import re
import time
from openai import OpenAI
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from database import SessionLocal, engine
from models import Base, Story, User
from clerk_backend_api import Clerk

# =========================
# ENVIRONMENT
# =========================

load_dotenv()

clerk = Clerk(
    bearer_auth=os.getenv("CLERK_SECRET_KEY")
)


# =========================
# DATABASE
# =========================

Base.metadata.create_all(bind=engine)


# =========================
# SYNC USER WITH CLERK
# =========================

def sync_user(db, user_id):

    clerk_user = clerk.users.get(user_id=user_id)

    email = next(
        (
            address.email_address
            for address in (clerk_user.email_addresses or [])
            if address.id == clerk_user.primary_email_address_id
        ),
        None
    )

    if not email:
        raise HTTPException(
            status_code=400,
            detail="No primary email found in Clerk"
        )

    user = db.query(User).filter(
        User.clerk_user_id == user_id
    ).first()

    if user:
        user.email = email
    else:
        user = User(
            clerk_user_id=user_id,
            email=email
        )
        db.add(user)

    db.commit()

    return user

# ============================================================
# FASTAPI
# ============================================================

app = FastAPI()


# ============================================================
# CORS
# ============================================================

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# ENVIRONMENT
# ============================================================

load_dotenv()
clerk = Clerk(
    bearer_auth=os.getenv("CLERK_SECRET_KEY")
)

# ============================================================
# OPENROUTER
# ============================================================

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("API_KEY"),
)


# ============================================================
# REQUEST MODELS
# ============================================================

class SaveStoryRequest(BaseModel):
    genre: str
    title: str
    content: str


class GenerateStoryRequest(BaseModel):
    genre: str
    choice: str = ""
    story_so_far: str = ""
    turn: int = 0
    max_turns: int = 5


# ============================================================
# HOME
# ============================================================

@app.get("/")
def home():
    return {
        "message": "Backend running"
    }



# ============================================================
# SAVE STORY
# ============================================================

@app.post("/stories")
def save_story(
    story: SaveStoryRequest,
    user_id: str = Depends(require_user)
):
    db = SessionLocal()

    try:
        sync_user(db, user_id)
        new_story = Story(
            genre=story.genre,
            title=story.title,
            content=story.content,
            user_id=user_id
        )

        db.add(new_story)
        db.commit()
        db.refresh(new_story)

        return {
            "message": "Story saved",
            "id": new_story.id
        }

    finally:
        db.close()


# ============================================================
# GET STORIES
# ============================================================

@app.get("/stories")
def get_stories(
    user_id: str = Depends(require_user)
):
    db = SessionLocal()

    try:
        stories = (
            db.query(Story)
            .filter(Story.user_id == user_id)
            .order_by(Story.id.desc())
            .all()
        )

        return stories

    finally:
        db.close()



# ============================================================
# CALL AI
# ============================================================


def call_ai(prompt):

    last_error = None

    for attempt in range(2):

        try:

            token_limit = 2500 if attempt == 0 else 3500

            print("\n==============================")
            print("AI ATTEMPT:", attempt + 1)
            print("TOKEN LIMIT:", token_limit)
            print("==============================")

            response = client.chat.completions.create(
                model="openrouter/free",

                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are an expert interactive fiction "
                            "writer. Follow the requested format exactly. "
                            "Write concise, complete scenes."
                        )
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],

                max_tokens=token_limit,
                temperature=0.8
            )

            ai_choice = response.choices[0]

            text = (
                ai_choice.message.content or ""
            ).strip()

            finish_reason = ai_choice.finish_reason

            usage = response.usage

            print("FINISH REASON:", finish_reason)

            if usage:
                print("COMPLETION TOKENS:", usage.completion_tokens)

            print("AI RESPONSE:", text)

            if not text:
                last_error = "Empty AI response"
                continue

            if finish_reason == "length":

                print("Response truncated. Retrying with more tokens.")

                if attempt == 0:
                    continue

                return text, "length"

            return text, finish_reason

        except Exception as e:

            last_error = str(e)

            print("OPENROUTER ERROR:", last_error)

            if attempt == 0:
                time.sleep(2)

    return "", str(last_error or "AI request failed")



# ============================================================
# PARSE AI RESPONSE
# ============================================================

def parse_response(text):

    if not text:
        return "", []


    # Fix literal escaped newlines
    text = text.replace(
        "\\n",
        "\n"
    ).strip()


    story_part = text

    choices = []


    # --------------------------------------------------------
    # Find CHOICES:
    # Works with:
    # CHOICES:
    # Choices:
    # choices:
    # --------------------------------------------------------

    choices_match = re.search(
        r"\bchoices\s*:",
        text,
        re.IGNORECASE
    )


    if choices_match:

        story_part = text[
            :choices_match.start()
        ].strip()

        choices_text = text[
            choices_match.end():
        ].strip()


        # ----------------------------------------------------
        # Parse choices
        # ----------------------------------------------------

        for line in choices_text.splitlines():

            line = line.strip()

            if not line:
                continue


            match = re.match(
                r"^\d+\s*[\.\)\-:]\s*(.+)$",
                line
            )


            if match:

                choice = match.group(1).strip()

                if choice:
                    choices.append(choice)


            elif line.startswith("-"):

                choice = line[1:].strip()

                if choice:
                    choices.append(choice)


    # --------------------------------------------------------
    # If CHOICES wasn't found,
    # search entire response for numbered choices.
    # --------------------------------------------------------

    if len(choices) < 2:

        numbered = []

        for line in text.splitlines():

            line = line.strip()

            match = re.match(
                r"^\d+\s*[\.\)\-:]\s*(.+)$",
                line
            )

            if match:

                numbered.append(
                    match.group(1).strip()
                )


        if len(numbered) >= 2:

            choices = numbered[:2]


    # --------------------------------------------------------
    # Remove STORY heading
    # --------------------------------------------------------

    story_part = re.sub(
        r"^\s*STORY\s*:\s*",
        "",
        story_part,
        flags=re.IGNORECASE
    ).strip()


    # --------------------------------------------------------
    # Remove choices section from story
    # --------------------------------------------------------

    story_part = re.sub(
        r"\s*CHOICES\s*:.*$",
        "",
        story_part,
        flags=re.IGNORECASE | re.DOTALL
    ).strip()


    # --------------------------------------------------------
    # Clean choices
    # --------------------------------------------------------

    cleaned_choices = []

    for choice in choices:

        choice = choice.replace(
            "\\n",
            " "
        ).strip()

        if choice:
            cleaned_choices.append(choice)


    choices = cleaned_choices[:2]


    return story_part, choices


# ============================================================
# GENERATE STORY
# ============================================================

@app.post("/generate-story")
def generate_story(req: GenerateStoryRequest):

    try:

        # ====================================================
        # DETERMINE STAGE
        # ====================================================

        is_opening = (
            req.turn == 0
        )

        is_ending = (
            req.turn >= req.max_turns
            and not is_opening
        )


        # ====================================================
        # LIMIT STORY CONTEXT
        # ====================================================

        # Keep the most recent part of the story.
        # This prevents the prompt from becoming enormous.

        story_context = (
            req.story_so_far[-10000:]
        )


        # ====================================================
        # OPENING
        # ====================================================

        if is_opening:

            prompt = f"""
Write the opening scene of an interactive {req.genre} story.

Rules:
- Write only 50-70 words.
- Establish the setting.
- Establish the atmosphere.
- Introduce the protagonist and situation.
- Introduce a mystery, conflict, or danger.
- End at a decision point.
- Do not mention AI.
- Do not mention this prompt.

Then give EXACTLY 2 choices.

Each choice:
- Must be an action.
- Must be different from the other.
- Must be under 10 words.
- Must not be a question.

Use EXACTLY:

STORY:
<story>

CHOICES:
1. <choice>
2. <choice>
"""


        # ====================================================
        # FINAL ENDING
        # ====================================================

        elif is_ending:

            prompt = f"""
Write the FINAL scene of this interactive {req.genre} story.

STORY SO FAR:

{story_context}

FINAL PLAYER CHOICE:

{req.choice}

Rules:
- Write 90-120 words.
- Continue directly from the previous story.
- Make the final choice matter.
- Resolve the main conflict.
- Tie together important events.
- Make the ending satisfying and dramatic.
- Do not introduce a new major plot.
- Do not create a cliffhanger.
- Do not provide choices.
- Do not mention AI.
- Do not mention this prompt.
- Finish with a complete sentence.
- Make this feel like a genuine ending.

Return ONLY the final story.
"""


        # ====================================================
        # CONTINUATION
        # ====================================================

        else:

            if req.turn == req.max_turns - 1:

                ending_note = """
This is the final decision point before the ending.

Move the main conflict toward its climax.
Make both choices important.
Do not end the story yet.
"""

            else:

                ending_note = ""


            prompt = f"""
Continue this interactive {req.genre} story.

STORY SO FAR:

{story_context}

PLAYER CHOICE:

{req.choice}

{ending_note}

Rules:
- Write only 50-70 words.
- Continue directly from the previous scene.
- The player's choice MUST affect what happens.
- Remember previous characters and events.
- Do not restart the story.
- Do not repeat previous scenes.
- Do not contradict previous events.
- Do not mention AI.
- End at a decision point.

Then give EXACTLY 2 choices.

Each choice:
- Must be an action.
- Must be different from the other.
- Must be under 10 words.
- Must not be a question.

Use EXACTLY:

STORY:
<continuation>

CHOICES:
1. <choice>
2. <choice>
"""


        # ====================================================
        # CALL AI
        # ====================================================

        text, finish_reason = call_ai(
            prompt
        )


        # ====================================================
        # TRUNCATED
        # ====================================================

        if finish_reason == "length":

            print(
                "Final AI attempt was truncated."
            )

            return {
                "error": "truncated",
                "story": "",
                "choices": [],
                "ended": False
            }


        # ====================================================
        # AI ERROR
        # ====================================================

        if not text:

            return {
                "error": "empty_response",
                "story": "",
                "choices": [],
                "ended": False
            }


        # ====================================================
        # FINAL ENDING
        # ====================================================

        if is_ending:

            final_story = (
                text
                .replace("\\n", "\n")
                .strip()
            )


            return {
                "story": final_story,
                "choices": [],
                "ended": True
            }


        # ====================================================
        # PARSE
        # ====================================================

        story_part, choices = parse_response(
            text
        )


        # ====================================================
        # IF CHOICES ARE MISSING
        # ====================================================

        if len(choices) < 2:

            print(
                "Choices missing."
            )

            print(
                "Running simplified retry..."
            )


            retry_prompt = f"""
You are continuing an interactive {req.genre} story.

Previous story:

{story_context}

Player chose:

{req.choice}

Return ONLY this format:

STORY:
Write 40-60 words continuing the story.

CHOICES:
1. A short action.
2. A different short action.

IMPORTANT:
You MUST provide exactly 2 choices.
"""


            retry_text, retry_reason = call_ai(
                retry_prompt
            )


            if (
                retry_text
                and retry_reason != "length"
            ):

                retry_story, retry_choices = (
                    parse_response(retry_text)
                )


                if len(retry_choices) >= 2:

                    story_part = retry_story

                    choices = retry_choices[:2]


        # ====================================================
        # STILL NO CHOICES
        # ====================================================

        if len(choices) < 2:

            return {
                "error": "no_choices",
                "story": "",
                "choices": [],
                "ended": False
            }


        # ====================================================
        # SUCCESS
        # ====================================================

        return {
            "story": story_part,
            "choices": choices[:2],
            "ended": False
        }


    except Exception as e:

        print("\n==============================")
        print("BACKEND ERROR")
        print("==============================")
        print(str(e))
        print("==============================\n")


        return {
            "error": str(e)
        }

@app.get("/me")
def get_current_user(
    user_id: str = Depends(require_user)
):
    db = SessionLocal()

    try:
        user = sync_user(db, user_id)

        return {
            "user_id": user.clerk_user_id,
            "email": user.email
        }

    finally:
        db.close()
