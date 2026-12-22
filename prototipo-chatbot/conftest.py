import pytest


@pytest.fixture(autouse=True)
def banco_temporario(tmp_path, monkeypatch):
    """Cada teste usa um banco SQLite novo e vazio (nunca o conversas.db real)."""
    monkeypatch.setenv("DB_PATH", str(tmp_path / "teste.db"))
