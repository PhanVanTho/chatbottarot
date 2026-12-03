import sys
import subprocess

# Chay ung dung FastAPI voi live-reload tu dong
if __name__ == "__main__":
    subprocess.run([sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "2643", "--reload"])

