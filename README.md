# Unlock the Secret

Static website for GitHub Pages. Upload index.html, style.css and script.js to a public repository. In Settings > Pages select Deploy from a branch, main, / (root). Use the resulting HTTPS URL.

Run `python generate_codes.py` locally and enter your message. Print each generated code on its respective sticker. Do not publish the generated codes or message in the repository. Enter the four codes on the website to test before printing. The codes are case-sensitive. A new generation creates a new set: keep a private backup of all four.

The scheme uses 4-of-4 XOR secret sharing, not Shamir. Three cryptographically random byte arrays mask the UTF-8 message and its SHA-256 checksum. The fourth is calculated by XOR. All four reconstruct the payload. The checksum detects accidental errors, not authenticity. Message length is visible from the share length. Codes are stored locally in the visitor's browser until cleared. No server receives them. The Web Crypto API requires HTTPS or localhost. For local testing run `python -m http.server 8000` and visit http://localhost:8000.

Longer messages produce longer sticker codes; use a short message for manual entry.
