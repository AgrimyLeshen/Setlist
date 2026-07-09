import datetime
import jwt
import pytest
from app.services.password_service import PasswordService

SERVICE_MODULE = "app.services.password_service"

import app.services.password_service as password_service

@pytest.fixture(autouse=True)
def jwt_secret(monkeypatch):
    monkeypatch.setattr(password_service, "jwt_secret_key", "test-secret")


class TestHashPassword:
    def test_hashes_password(self):
        password = "my_secure_password"

        hashed = PasswordService.hash_password(password)

        assert hashed != password
        assert isinstance(hashed, str)
        assert hashed.startswith("$2")

    def test_hashes_same_password_differently(self):
        password = "my_secure_password"

        hash1 = PasswordService.hash_password(password)
        hash2 = PasswordService.hash_password(password)

        assert hash1 != hash2


class TestVerifyPassword:
    def test_returns_true_for_correct_password(self):
        password = "my_secure_password"
        hashed = PasswordService.hash_password(password)

        assert PasswordService.verify_password(password, hashed) is True

    def test_returns_false_for_wrong_password(self):
        hashed = PasswordService.hash_password("correct_password")

        assert PasswordService.verify_password("wrong_password", hashed) is False


class TestGenerateToken:
    def test_generates_valid_jwt(self):
        token = PasswordService.generate_token(123)

        assert isinstance(token, str)
        assert token.count(".") == 2

    def test_generated_token_contains_user_id(self):
        token = PasswordService.generate_token(456)

        user_id = PasswordService.verify_token(token)

        assert user_id == 456


class TestVerifyToken:
    def test_returns_user_id_for_valid_token(self):
        token = PasswordService.generate_token(789)

        assert PasswordService.verify_token(token) == 789

    def test_returns_none_for_invalid_token(self):
        assert PasswordService.verify_token("this.is.not.a.jwt") is None

    def test_returns_none_for_expired_token(self, monkeypatch):
        import app.services.password_service as password_service

        payload = {
            "id": 1,
            "exp": (
                datetime.datetime.now(datetime.timezone.utc)
                - datetime.timedelta(days=1)
            ).timestamp(),
        }

        expired_token = jwt.encode(
            payload,
            password_service.jwt_secret_key,
            algorithm="HS256",
        )

        assert PasswordService.verify_token(expired_token) is None

    def test_returns_none_for_token_with_wrong_signature(self):
        payload = {
            "id": 5,
            "exp": (
                datetime.datetime.now(datetime.timezone.utc)
                + datetime.timedelta(days=1)
            ).timestamp(),
        }

        invalid_token = jwt.encode(
            payload,
            "wrong-secret",
            algorithm="HS256",
        )

        assert PasswordService.verify_token(invalid_token) is None