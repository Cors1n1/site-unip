from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "O Cérebro está online! 🧠"}

@app.get("/api/status")
def get_status():
    return {"status": "ok", "system": "Second Brain v1"}

