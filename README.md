# Kryptone AI — Open source voice assistant for Windows

Kryptone AI combines local Ollama chat, offline Windows Whisper transcription,
a 3D desktop pet and voice controlled workspace tools.

**Explore:** [Voice assistant](about.html) · [Windows setup](desktop-guide.html) ·
[Features and limits](features.html)

## Find Kryptone in Google

Publish the web workspace to a public URL. On Vercel, the production build uses
the project production URL for canonical links and `sitemap.xml`; for another
host, set `KRYPTONE_SITE_URL` to the public HTTPS origin when building. Verify
the domain in Google Search Console, submit `sitemap.xml`, and inspect the home,
voice, setup and features URLs. Request indexing when available.

Google chooses titles, snippets, sitelinks and AI Overviews automatically. These
steps help discovery but do not guarantee inclusion, ranking or a particular
appearance. [Google’s sitelinks guidance](https://developers.google.com/search/docs/appearance/sitelinks)
and [indexing instructions](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
explain the process.

## Voice showcase

Open **Voice showcase** in the web sidebar for the responsive landing page.
It uses the project’s live 3D portrait with an original SVG fallback, and links
directly to the Voice Assistant. The light visual direction is inspired by
[Lumin by Alex Bellingham](https://dribbble.com/shots/23022517-Lumin-Rest-AI-Voice-Assistant);
the reference artwork is not included. Kryptone is presented as a choice for
local voice workflows, with its requirements explained on the page.

## Voice Assistant

Open **Voice Assistant** in the sidebar. Use **Push to talk** for one request,
or **Live conversation** to listen between replies. The Windows edition also
offers **Hands-free** with the Kryptone or Ultron wake word. Stop voice to end
the session. The view shows the latest transcript and reply.

Windows requires the Whisper setup included with the desktop ZIP and uses
local transcription and the Windows speech voice. The browser uses its speech
recognition and synthesis APIs; recognition may send audio to the browser
provider and requires permission. Select a recognition language before starting.
Model answers require a connected model; built-in commands such as “Show tasks”
work locally.

## Daylight color system

The workspace and Windows pet use a light palette. Open **Color palette** in
the sidebar to choose Aurora, Ocean, Citrus or Orchid. The choice is saved
locally and updates the canvas, controls and portrait lighting. The pet follows
the choice when it shares the workspace browser storage.

The visual direction draws on the clean workspace organization of
[Olyx by Repo Studio](https://dribbble.com/shots/27448217-Olyx-AI-Dashboard)
and the luminous material study in
[AI Ball by Endi](https://dribbble.com/shots/26501945-AI-Ball-Minimal-Futuristic-Interface-Concept).
Kryptone's gradients, interface and procedural portrait are implemented in this
project; the reference artwork is not included.

Kryptone is a white character assistant with a browser workspace and a Windows
desktop edition. The browser has local commands, voice controls and a primitive
3D studio. The desktop edition adds local Ollama chat, Whisper transcription,
screen tools, a floating pet and integrations.

## Install on Windows, step by step

1. Download **kryptone-desktop.zip** from this repository, or use **Setup guide →
   Download desktop ZIP** in the web workspace.
2. Right-click the ZIP and choose **Extract All**. Open the extracted
   **Kryptone Assistant** folder. A short path such as `C:\Kryptone` is useful.
3. Double-click `desktop.cmd` for the recommended model catalog. Keep the
   command window open. First setup needs internet and substantial disk space:
   several models are large. Windows Package Manager may install missing Python
   or Ollama. Follow any installer prompts. Use `desktop-lite.cmd` instead for
   only the compact Nemotron starter.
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

## Recommended models

Full Windows setup pulls every model in `models.json`, which is also the
source for the Model hub and desktop catalog. Lite setup pulls only the model
marked `lite`. Run `ollama-models.cmd` to download one model later.

| Model | Suggested use | Pull command |
| --- | --- | --- |
| GPT-OSS 20B | General questions and reasoning | `ollama pull gpt-oss:20b` |
| Muse Glimmer 1.5 | Coding and complex tasks | `ollama pull muse-glimmer-1.5` |
| Inkling 2 Mini | Coding and vision | `ollama pull inkling-2-mini` |
| LFM3 | Lightweight text | `ollama pull lfm3` |
| Nemotron Bolt E2B | Lightweight starter | `ollama pull nemotron-3.5-bolt:e2b` |
| Nemotron Bolt E4B | Compact vision | `ollama pull nemotron-3.5-bolt:e4b` |
| MedGemma | Medical research, not clinical advice | `ollama pull medgemma` |

Choose models according to available memory and disk space. Setup reports
failed pulls so you can retry. MedGemma is not a substitute for a clinician.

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

Open **Task Studio** for editable workflows, task examples, a local file shelf
and the capability guide. The Windows edition also includes app, media, PC
status and Visual Pilot examples. Pilot opens a prepared task for review.

Choose a workflow, enter a topic if it uses `{topic}`, edit the commands and
select **Run workflow**. Each step saves immediately; **Stop after step** keeps
completed changes. Save a recipe to reuse it later. Supported steps include
briefs, task and note lists, note search, adding tasks or notes, and reminders.

The file shelf accepts up to 50 text files of 60 KB each. Search names and
contents, preview a file, or ask the assistant to summarize it. Files stay in
the workspace's browser storage until removed or that storage is cleared.
Model replies require a connected model; remote model requests ask for internet
permission. Web and Windows workspaces keep separate local data.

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

## Capability guide and limits

Gmail and Google Calendar sync, Telegram, voice identity, automatic news, palm
gestures and alarms while the app is closed are not implemented. Reminders
appear when the app is open or reopened. Browser voice
and model access depend on the browser and provider. The desktop app uses local
Whisper after setup; voice pauses during replies. The web workspace cannot
control Windows applications. Open **Task Studio → Capabilities** for a guide to
the availability of each feature in the current workspace.

## Develop the web workspace

The frontend uses TypeScript, JavaScript, CSS, Vite and GSAP. Install Node.js
20.19+ or 22.12+, then run:

```sh
npm install
npm run dev
```

For a production build, run `npm run build`, then `npm run preview`.
The Windows backend uses Python. The web app requires a Vite build; opening
`index.html` as a local file will not load the TypeScript modules.

## Deploy on Vercel

Import this repository as a Vite project. Vercel runs `npm run build` and
serves `dist`. No environment variables are required for the workspace. Desktop
controls and offline models run on Windows, not on Vercel.

## License

Project code is Apache License 2.0; see `LICENSE` and the notice in the desktop
archive. Models and dependencies have their own terms.
# Daily desk and comparison

Use **Daily desk** to import ICS events, view EML files, download an email draft,
refresh Hacker News headlines, and schedule a local brief while the workspace is
open. Imports do not sync accounts; recurring events are not expanded. Use
**Compare** for linked descriptions of competing products and current limits.
# 3D character and search visibility

The workspace uses Three.js for the white character and GSAP for its poses.
The Windows pet uses a bundled offline build with an SVG fallback when WebGL
is unavailable. Run `npm run build:character` from this workspace to rebuild
the desktop bundle in the sibling `Kryptone Assistant` folder (or in
`character-build` when working from the web repository alone).

## Publish and request Google indexing

Publishing makes the web workspace available at a public URL. Indexing lets
Google consider that URL for search results. Neither is needed for local use;
indexing is optional and does not guarantee ranking or inclusion.

Deploy this repository to Vercel with Vite, `npm run build`, and output `dist`.
On production builds, set the Vercel system environment variables to expose
`VERCEL_ENV` and `VERCEL_PROJECT_PRODUCTION_URL`. The build generates canonical
links, `robots.txt` and a sitemap for the workspace and About page. Preview
deployments disallow crawling. If hosting elsewhere, configure the equivalent
production origin in `vite.config.mjs`.

After deployment, add and verify the public domain in Google Search Console,
submit `https://YOUR-DOMAIN/sitemap.xml`, and inspect the home and About URLs.
Google decides whether and when to index or rank pages. A sitemap does not
guarantee placement or visibility. See the [Google indexing guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview).
# Light portrait workspace

Kryptone now uses a light palette and a sculpted, stylized porcelain portrait.
Three.js renders the face and GSAP animates expressions, gaze and blinking.
The Windows pet includes the same offline bundle. WebGL is required for the
portrait; the existing SVG appears when WebGL is unavailable.

Use **Internet: ask first** to manage permission. News, weather, web search,
browser voice and remote model requests ask before connecting. Choose **Allow
this time** or **Always allow**; choose **Keep offline** in the header settings
to revoke the saved preference. Browser speech may use the browser provider's
service. Local Ollama and desktop Whisper remain available without internet.
Installation and model downloads still require internet separately.

The design draws on the voice and screen workflows described by
[Freefall](https://github.com/walidboulanouar/freefall),
[OpenUltron](https://github.com/codeWithNitish01/OpenUltron) and
[Skydive](https://openai.com/index/meet-skydive/). Pilot still reviews steps
individually; live voice is turn based.
