# Unlock the Secret

This static website is a four-sticker treasure hunt for a personalized secret message. Find the Angel & Stitch sticker clues around Athens 11147, collect the code printed on each sticker, and enter all four codes on the site to reveal the message.

## How it works

1. The local generator creates a fresh 128-bit AES key and a random 12-byte nonce.
2. It encrypts the message with **AES-128-GCM**. GCM also adds an authentication tag, so the browser can detect incorrect codes or modified ciphertext.
3. The generator splits the key into four 4-byte (32-bit) pieces. Each sticker code is its two-digit sticker number followed by that piece as eight hexadecimal characters, for example `01` plus eight hex digits. The sticker number determines which input the code belongs in.
4. The generator writes only the Base64URL-encoded nonce, ciphertext, and authentication tag to `script.js`. In the browser, the four code pieces are joined to rebuild the key, and the Web Crypto API attempts to decrypt the message. All four correct codes are needed.

The site is static: no server receives the codes. Entered codes are saved in that browser's local storage until cleared with **Clear collected codes**.

## Create or change the message

Install the generator dependency:

```sh
python -m pip install -r requirements.txt
```

Run the generator locally:

```sh
python generate_codes.py
```

Enter the new message when prompted. Alternatively, set a temporary `LOVE_MESSAGE` environment variable before running the generator. It updates `script.js` with a new encrypted payload and prints four new sticker codes. Replace the codes on the matching physical stickers, then test all four on the site before distributing them.

Never commit or publish the plaintext message or the four codes. The encrypted payload in `script.js` is public; anyone with all four sticker codes can decrypt it. Each individual code contains 32 bits of key material, so protect the physical stickers.

## Run and publish

For local testing, start a server from the project directory:

```sh
python -m http.server 8000
```

Visit <http://localhost:8000>. The Web Crypto API requires HTTPS or localhost.

To publish with GitHub Pages, push the site files to a public repository, then in **Settings > Pages** select **Deploy from a branch**, choose `main` and `/(root)`, and open the resulting HTTPS URL. Include `index.html`, `style.css`, `script.js`, and the image asset. Do not include sticker codes or the plaintext message.
