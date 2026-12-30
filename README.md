# Kryptone AI

Kryptone is a white character assistant with a browser workspace and a Windows
desktop edition. The browser has local commands, voice controls and a primitive
3D studio. The desktop edition adds local Ollama chat, Whisper transcription,
screen tools, a floating pet and integrations.

## Install on Windows, step by step

1. Download **kryptone-desktop.zip** from this repository, or use **Setup guide →
   Download desktop ZIP** in the web workspace.
2. Right-click the ZIP and choose **Extract All**. Open the extracted
   **Kryptone Assistant** folder. A short path such as `C:\Kryptone` is useful.
3. Double-click `desktop-lite.cmd`. Keep the command window open. First setup
   needs internet and disk space to install Python dependencies, Whisper and a
   starter Ollama model. Windows Package Manager may install missing Python or
   Ollama. Follow any installer prompts.
4. When the workspace opens, select an installed model. Type `What time is it?`
   to try a local command, then ask a question to use the model.
5. Choose **Live voice** to speak between replies, or enable **Hands-free** and
   say the selected wake word followed by your request. Allow microphone access
   if Windows asks. Use **Stop voice** to stop playback.
6. Open **Pet mode** to leave the floating companion on the desktop. Choose
   **Quit Kryptone** in its panel to stop the app and microphone.

`desktop.cmd` attempts the full model set and Claude Code. It can use many tens
of GB and may require separate account setup. `desktop-local.cmd` opens an
existing installation without pulling the full model set.

### If setup fails

Read the message in the command window. Install Python 3.12 and Ollama for
Windows if they are missing, start Ollama, and open PowerShell in the extracted
**Kryptone Assistant** folder. Run these commands one at a time:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_whisper.py
ollama pull llama3.2
ollama list
.\desktop-local.cmd
```

If a model download fails, check its exact name and available disk space. Select
any installed text model for chat. Screen tasks need an image capable model.
If the microphone does not work, check Windows microphone permissions and the
selected input device. See `README.md` inside the desktop ZIP for more details.

## Use the browser workspace

1. Open the deployed site and select **Assistant**. Try `What time is it?`,
   `Note buy milk`, `Show notes`, `Task finish report` or `Show tasks`.
2. For open-ended answers, select **Model settings**. Enter an OpenAI compatible
   base URL and model name. An API key is optional if the provider does not
   require one. The endpoint must allow browser requests; hosted pages may be
   unable to reach a local Ollama server. Settings stay in the current tab.
3. Select **Live voice** and allow microphone access. Browser speech recognition
   may use your browser provider’s service. It listens between spoken replies.
4. Open **Organizer** to add and check off tasks, search notes, or schedule and
   cancel reminders. You can also say or type `Complete task 1`,
   `Search notes for milk`, or `Remind me in 5 minutes to take a break`.
   Reminders appear while the tab is open or when you return.
5. Attach a text, Markdown, CSV or JSON file under 60 KB for a model reply.
   Replies stream when the endpoint supports it; **Stop reply** cancels a
   generation. **Export** saves the current conversation as text.
6. Try `Weather in Bengaluru` for current conditions from Open-Meteo or
   `Search web for design trends` for a search link. Internet is required.
7. Open **3D Studio**, select a shape and size, and export OBJ or Blender code.

## Desktop tasks and examples

| Task | Example or where to open it |
| --- | --- |
| Questions, writing and code | Type or speak a request with an installed Ollama model. |
| Notes | `Note buy milk`, `Show notes` |
| Tasks | `Task finish report`, `Show tasks`; manage them in **Tasks**. |
| Reminders | `Remind me in 5 minutes to take a break`, `Show reminders`, `Cancel reminder 1`; schedule or cancel in **Tasks**. |
| Task and note search | `Complete task 1`, `Search notes for report` |
| Brief and timer | `Morning brief`, `Timer 5 minutes`; timers run while the app is open. |
| Calendar | Import an `.ics` file in **Tasks**. Recurring events are not expanded. |
| Weather and search | `Weather in Bengaluru`, `Search web for design trends`; internet required. |
| Open apps | `Open calculator`, `Open notepad`, `Open paint` |
| Media and PC status | `Volume up`, `Volume down`, `Mute`, `Play pause`, `PC status` |
| Clipboard | `Read clipboard` |
| Camera and screen | Attach a photo or text file, capture a camera image or screen, then ask a vision model. |
| Visual Pilot | Open **Pilot**, select a vision model and describe the task. Review and approve each proposed action. |
| 3D modeling | Open **3D Studio**. Describe a scene to a text model or edit JSON; export GLB, Blender Python or JSON. |
| Figma | Load the included development plugin to export simple layers to HTML or create frames from JSON. |
| VS Code | Open `vscode-extension` in VS Code, press F5, then run `Kryptone: Open Chat`. |
| Desktop pet | Open Pet mode to chat, switch voice modes and reopen the workspace. |

Pilot can propose clicks, scrolling, typing, Tab, Enter and Escape. It needs
approval at each step and can misread the screen. 3D scenes use geometric
primitives; complex organic models need further editing.

## Current limits

Gmail and Google Calendar sync, Telegram, voice identity, automatic news, palm
gestures and alarms while the app is closed are not implemented. Reminders
appear when the app is open or reopened. Browser voice
and model access depend on the browser and provider. The desktop app uses local
Whisper after setup; voice pauses during replies. The web workspace cannot
control Windows applications.

## Deploy on Vercel

Import this repository as a new Vercel project. The included `vercel.json`
serves the static workspace. No environment variables are required. Desktop
controls and offline models run on Windows, not on Vercel.

## License

Project code is Apache License 2.0; see `LICENSE` and the notice in the desktop
archive. Models and dependencies have their own terms.
