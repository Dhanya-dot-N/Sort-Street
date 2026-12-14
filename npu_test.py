"""Run:  pip install openvino openvino-tokenizers openvino-genai huggingface_hub
      python npu_test.py
First run downloads about 2.5 GB and takes a few minutes to compile."""
import time
import openvino as ov
import openvino_genai as genai
from huggingface_hub import snapshot_download

MODEL = "OpenVINO/Phi-3.5-mini-instruct-int4-cw-ov"
print("Devices found:", ov.Core().available_devices)
path = snapshot_download(MODEL, local_dir="model")

for device in ["NPU", "GPU", "CPU"]:
    try:
        print(f"\nLoading on {device}...")
        t = time.time()
        cfg = {"CACHE_DIR": ".ovcache"} if device != "NPU" else {"NPUW_CACHE_DIR": ".npucache"}
        pipe = genai.LLMPipeline(path, device, **cfg)
        print(f"Loaded in {time.time() - t:.0f}s")
        t = time.time()
        print(pipe.generate("Why does a banana leaf go in the wet waste bin? One sentence.", max_new_tokens=60))
        print(f"Answered in {time.time() - t:.1f}s on {device}. SUCCESS")
        break
    except Exception as e:
        print(f"{device} failed: {e}")
