from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama

app = FastAPI()

# Allow React to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


@app.post("/chat")
def chat(request: ChatRequest):
    response = ollama.chat(
        model="mistral",  # Switch back to llama3
        messages=[
            {"role": "system", "content": "You are a professional freelance mentor AI."},
            {"role": "user", "content": request.message},
        ],
    )

    return {"reply": response["message"]["content"]}