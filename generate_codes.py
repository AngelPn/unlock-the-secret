"""Generate an AES-GCM ciphertext and split the AES key into four sticker pieces."""
import base64
import os
import re
import secrets
from getpass import getpass
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def base64url(raw):
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


message_text = os.environ.get("LOVE_MESSAGE")
if message_text is None:
    message_text = getpass("Enter your secret love message: ")

message = message_text.encode("utf-8")
if not message:
    raise SystemExit("Message cannot be empty.")

key = AESGCM.generate_key(bit_length=128)
nonce = secrets.token_bytes(12)
ciphertext = nonce + AESGCM(key).encrypt(nonce, message, None)
ciphertext_b64 = base64url(ciphertext)

shares = [key[offset:offset + 4] for offset in range(0, len(key), 4)]

script_path = Path(__file__).with_name("script.js")
script = script_path.read_text(encoding="utf-8")
updated, replacements = re.subn(
    r"const encryptedPayload = '[^']*';",
    f"const encryptedPayload = '{ciphertext_b64}';",
    script,
    count=1,
)
if replacements != 1:
    raise SystemExit("Could not find the encryptedPayload marker in script.js.")
script_path.write_text(updated, encoding="utf-8")

for i, share in enumerate(shares, 1):
    print(f"{i:02d}{share.hex().upper()}")
