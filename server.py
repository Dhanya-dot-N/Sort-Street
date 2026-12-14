"""Serves the game locally and runs the AI guide on the Intel NPU (GPU/CPU fallback)."""
import json
import sys
import threading
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

FROZEN = getattr(sys, "frozen", False)
BASE = Path(sys.executable).parent if FROZEN else Path(__file__).parent
WEB = Path(getattr(sys, "_MEIPASS", BASE)) / "web"
MODEL_ID = "OpenVINO/Phi-3.5-mini-instruct-int4-cw-ov"

pipe = None
device_used = None
lock = threading.Lock()


def load_model():
    global pipe, device_used
    try:
        import openvino_genai as genai
        from huggingface_hub import snapshot_download

        path = BASE / "model"
        if not (path / "openvino_model.xml").exists():
            print("Downloading model (first run only)...")
            snapshot_download(MODEL_ID, local_dir=path)
        for device in ("NPU", "GPU", "CPU"):
            try:
                print(f"Loading AI guide on {device}...")
                cache = str(BASE / ".npucache")
                cfg = {"NPUW_CACHE_DIR": cache} if device == "NPU" else {"CACHE_DIR": cache}
                pipe = genai.LLMPipeline(str(path), device, **cfg)
                device_used = device
                print(f"AI guide ready on {device}")
                return
            except Exception as e:
                print(f"{device} failed: {e}")
    except Exception as e:
        print(f"AI guide unavailable, using written tips: {e}")


def explain(d):
    if pipe is None or not lock.acquire(blocking=False):
        return {}
    try:
        verdict = "correctly" if d["chosen"] == d["correct"] else f"wrongly, in the {d['chosen']} bin"
        prompt = (
            "You are a friendly pourakarmika (sanitation worker) in Bengaluru teaching waste sorting.\n"
            f"The player put a {d['item']} {verdict}. It belongs in the {d['correct']} bin.\n"
            f"Fact: {d['reason']}\n"
            "Using only this fact, reply with one short, kind sentence explaining why."
        )
        text = str(pipe.generate(prompt, max_new_tokens=60, do_sample=False)).strip()
        # drop a sentence cut off by the token limit
        end = max(text.rfind(c) for c in ".!?")
        return {"text": text[: end + 1] if end > 0 else text, "device": device_used}
    except Exception as e:
        print(f"Generation failed: {e}")
        return {}
    finally:
        lock.release()


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def do_POST(self):
        if self.path != "/explain":
            return self.send_error(404)
        try:
            data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            body = json.dumps(explain(data)).encode()
        except (ValueError, KeyError, TypeError):
            return self.send_error(400)
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(WEB)))
    url = f"http://127.0.0.1:{server.server_address[1]}/index.html"
    threading.Thread(target=server.serve_forever, daemon=True).start()
    threading.Thread(target=load_model, daemon=True).start()
    print(f"Game running at {url}")
    try:
        import webview

        webview.create_window("Sort Street", url, width=1280, height=800)
        webview.start()
    except Exception as e:
        print(f"Opening in browser instead ({e}). Close this window to quit.")
        webbrowser.open(url)
        threading.Event().wait()


if __name__ == "__main__":
    main()
