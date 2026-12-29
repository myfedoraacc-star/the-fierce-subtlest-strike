# The Fierce Subtlest Strike

A private daily discipline app: prayers, body, speaking, order, a way back after a slip, help with waswasa, and a search over the Qur'an and hadith. Entries stay on the device. There is no account and no server.

## Run it

```
npm start        # then open http://localhost:8000
npm test         # needs Node 20 or newer
```

On Android, install [strike.apk](https://github.com/myfedoraacc-star/the-fierce-subtlest-strike/releases/latest/download/strike.apk) (Android 10 or newer). On an iPhone, put this folder on a static HTTPS host and add the page to the Home Screen.

`android/build.sh` builds an unsigned APK. Sign every version with the same key, or Android refuses to update the installed app. The key is not in this repo and must never be.

## Files

- `content.js`: every task and every piece of guidance. Edit this to change the words.
- `logic.js`: progression, missed prayers, clean days.
- `search.js`, `library.js`: keyword and meaning search.
- `embeddings.bin`: one small vector per text. Run `npm install && npm run embed` after changing the sources.
- `android/`: the Android app around the same files, with an emulator test.
- `extension/`: Strike Guard, a browser extension for the laptop.

## The library

Texts are downloaded once from [hadith-api](https://github.com/fawazahmed0/hadith-api) and [quran-api](https://github.com/fawazahmed0/quran-api), then kept on the device: the six books, Muwatta Malik and three Forty Hadith collections. That is not every hadith. Numbers follow that data and can differ from other sites. Meaning search uses [bge-small-en-v1.5](https://huggingface.co/Xenova/bge-small-en-v1.5). It finds texts and never writes answers. The guidance in `content.js` has not been reviewed by a scholar.

## Strike Guard (laptop)

Open `chrome://extensions`, turn on Developer mode, choose "Load unpacked" and pick `extension/`. It covers pictures and videos in solid black when it finds a woman or sexual content. Detection happens on the laptop. It will miss some and cover some wrongly.

It is a modified copy of [HaramBlur](https://github.com/alganzory/HaramBlur) 0.2.6 by Mohamed Alganzory, under AGPL-3.0 (see `extension/LICENSE`). Changes, December 2026: solid black instead of blur, pictures hidden until checked, no minimum age or confidence for faces judged female, face models bundled, welcome and uninstall pages removed. Rebuild with `npx vite@4 build` inside `extension/`.

Fonts: Archivo and Amiri, both under the SIL Open Font License.
