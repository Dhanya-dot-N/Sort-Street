# Sort Street

**A game for good: learn India's four-bin waste rule by living a day in the neighbourhood.**

Built for *Game for Good 2026* (CMRIT x Intel). An on-device AI guide runs on the Intel NPU.

---

## The problem
Since 1 April 2026, India's Solid Waste Management Rules require every household to segregate waste at source into **four streams: Wet, Dry, Sanitary and Special Care**. Mixed waste cannot be composted or recycled, so it ends up in landfills, and waste workers sort it by hand. A rule does not change a habit. Practice does.

## The game
You walk through a circular neighbourhood with a school, temple, church, mosque, gurudwara, bakery, restaurant, supermarket, ration shop and flower market.

- **Live a day, then clean up:** eat on a banana leaf, light a candle, buy a cake, then sort what you generate.
- **Items sit where they would really be:** sanitary waste and medicines near homes, flower stems at the flower market, paper at the school.
- **35 items to sort.** Pick 3, 5 or 10 minutes and race the clock.
- **XP, streak bonuses, levels and ratings** (from "You have got potential" to "Best work, fastest ever!"), plus a score history, so players come back to beat their time.
- **Instant feedback:** a friendly AI guide explains why each choice was right or wrong.

## Meaningful Intel technology
| Intel technology | Role in Sort Street |
|---|---|
| **Intel NPU** | Runs the AI guide (Phi-3.5-mini, INT4) at low power, fully offline |
| **OpenVINO GenAI** | Loads and runs the model on the NPU |
| **Intel integrated GPU** | Renders the 3D world; fallback for the AI |
| **Intel CPU** | Game logic; last fallback for the AI |

The workload is split so the AI never makes the graphics stutter. The app tries the NPU first, then the GPU, then the CPU, so it also runs on machines without an NPU.

**Design rule:** the correct bin is decided by game code. The AI only explains, so it can never teach a wrong answer.

## Real-world impact
- Teaches the rule every household must now follow, through habit, not lectures.
- Works **offline and privately**: no cloud, no data leaves the device, so schools with poor internet can use it.
- **Honest scope:** this builds awareness. It does not fix collection or processing, and we have not yet measured changes in real-world habits.
- **Next:** Kannada and Hindi voices, a school pilot, and more local items and places.

## Tech stack
- **Game:** JavaScript, Three.js (WebGL), HTML and CSS
- **AI:** OpenVINO GenAI, Phi-3.5-mini INT4 (`OpenVINO/Phi-3.5-mini-instruct-int4-cw-ov`)
- **Backend:** Python local server
- **Packaging:** PyInstaller and pywebview (Windows `.exe`)
- **Hosting:** GitHub and Vercel (web demo)

## Controls
**WASD / arrows** move · **E** use or pick up · **Q** switch item in your bag

## Run it

**Windows app (full version with the NPU AI guide)**
1. Download and unzip the app folder from the submission link.
2. Run `SortStreet.exe`.
3. On first run the AI model (about 2.5 GB) downloads once. After that it works offline.

**From source**
```
pip install openvino openvino-tokenizers openvino-genai huggingface_hub pywebview
python server.py
```

**Check your NPU:** `python npu_test.py`

**Build the executable:** run `build_exe.bat`.

**Web demo:** the `web` folder is a static site. The web version shows written tips, because the NPU model runs only in the Windows app.

## Credits
3D rendering: [three.js](https://threejs.org) (MIT). Built by Dhanya N
