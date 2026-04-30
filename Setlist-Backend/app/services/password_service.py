import datetime
import os

import jwt
from passlib.context import CryptContext

password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
jwt_secret_key = os.getenv("JWT_SECRET_KEY")

class PasswordService:

    @staticmethod
    def hash_password(password: str)-> str:
        return password_context.hash(password)

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        return password_context.verify(plain_password, hashed_password)

    @staticmethod
    def generate_token(user_id: int):
        payload = {
            "exp": (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=365)).timestamp(),
            "id": user_id,
        }
        return jwt.encode(payload, jwt_secret_key, algorithm="HS256")

    @staticmethod
    def verify_token(token: str):
        try:
            payload = jwt.decode(token, jwt_secret_key, algorithms=["HS256"])
            return payload.get("id")
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None