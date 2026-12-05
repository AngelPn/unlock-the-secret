"""Run locally with Python 3. Never commit generated codes or the message."""
import base64
import hashlib
import secrets
from getpass import getpass

message = getpass('Enter your secret love message: ').encode('utf-8')
if not message:
    raise SystemExit('Message cannot be empty.')
payload = hashlib.sha256(message).digest() + message
shares = [secrets.token_bytes(len(payload)) for _ in range(3)]
shares.append(bytes(p ^ a ^ b ^ c for p, a, b, c in zip(payload, *shares)))
for i, share in enumerate(shares, 1):
    code = base64.urlsafe_b64encode(share).decode().rstrip('=')
    print(f'{i:02d}.{code}')
