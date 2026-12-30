# Kryptone AI

Kryptone is a white character assistant with a browser workspace and a Windows
desktop edition. The desktop source, Apache 2.0 license, and setup guide are in
`kryptone-desktop.zip`.

## Browser workspace

Open the Vercel site to use local commands, browser voice, and the 3D studio.
For AI replies, select **Model settings** and enter an OpenAI compatible base URL
and model name. The endpoint must allow browser requests. An optional API key
stays in the current tab. Browser speech recognition may use your browser
provider's service. Voice pauses during spoken replies.

## Windows desktop

Extract `kryptone-desktop.zip` and run `desktop-lite.cmd` inside the
Kryptone Assistant folder. First setup needs internet and disk space for Python
dependencies, Whisper and an Ollama model. `desktop.cmd` attempts the full model
set; `desktop-local.cmd` uses an existing installation. See the included README
for live voice, Pilot, Figma and VS Code instructions and limitations.

## Deploy on Vercel

Import this repository as a new Vercel project. The included `vercel.json` serves
the static workspace. No environment variables are required. Desktop controls
and offline models run on Windows, not on Vercel.

## License

Project code is Apache License 2.0; see `LICENSE` and the notice in the desktop
archive. Models and dependencies have their own terms.
