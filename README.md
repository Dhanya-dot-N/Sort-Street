# Sort Street

A 3D neighbourhood game that teaches India's four-stream waste segregation (SWM Rules, 2026): Wet, Dry, Sanitary and Special Care.

**Controls:** WASD / arrows to move, E to use, Q to switch item.

## On-device AI
An AI sanitation-worker guide explains each choice. It runs Phi-3.5-mini (INT4) locally with OpenVINO GenAI on the Intel NPU, falling back to GPU or CPU. Nothing is sent to the cloud. Sorting is checked by game code; the model only explains.

The web demo shows written tips only. The AI guide needs the desktop version.

## Run
    pip install openvino openvino-tokenizers openvino-genai huggingface_hub pywebview
    python server.py

The first run downloads the model.

## Build the Windows executable
Run `build_exe.bat`.

## Deploy the web demo
Deploy the `web` folder as a static site.

## Credits
3D rendering: three.js (MIT). Built with help from Claude.
