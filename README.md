# Unlock the Secret

Static website for GitHub Pages. Upload index.html, style.css and script.js to a public repository. In Settings > Pages select Deploy from a branch, main, / (root). Use the resulting HTTPS URL.

Install the generator dependency with `python -m pip install -r requirements.txt`.

Run `python generate_codes.py` locally and enter your message. You can also set a temporary `LOVE_MESSAGE` environment variable. The generator encrypts the message with AES-128-GCM, writes only the nonce and ciphertext to `script.js`, and prints four key pieces, each exactly 10 characters: a two-digit sticker number followed by eight hexadecimal characters. Print each piece on its matching sticker. Never publish the four pieces or the plaintext message. Enter the pieces on the website to test before printing. Hexadecimal pieces are case-insensitive.

The 128-bit AES key is divided into four 32-bit pieces, one per sticker; all four are needed to reconstruct it. This keeps each code short, but means guessing a single missing piece has 32-bit security. AES-GCM authenticates the ciphertext during browser decryption, so incorrect pieces fail authentication. The encrypted nonce and ciphertext are public, while key pieces are held only on the stickers and locally in the browser until cleared. No server receives the pieces. The Web Crypto API requires HTTPS or localhost. For local testing run `python -m http.server 8000` and visit http://localhost:8000.
