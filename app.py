from __future__ import annotations

import json
from datetime import datetime
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).parent
WEB_DIR = BASE_DIR / "web"
DATA_DIR = BASE_DIR / "data"
DATA_FILE = DATA_DIR / "risks.json"


def utc_now() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


def risk_level(impact: int, probability: int) -> str:
    score = impact * probability
    if score >= 15:
        return "Alto"
    if score >= 8:
        return "Medio"
    return "Bajo"


def seed_data() -> list[dict]:
    now = utc_now()
    rows = [
        {
            "id": 1,
            "name": "Phishing en finanzas",
            "description": "Correo falso solicitando credenciales del ERP.",
            "impact": 5,
            "probability": 4,
            "area": "Finanzas",
            "status": "Crítico",
            "date": now[:10],
            "createdAt": now,
            "updatedAt": now,
        },
        {
            "id": 2,
            "name": "Respaldos no probados",
            "description": "No se ha realizado prueba de restauración de backups en RRHH.",
            "impact": 4,
            "probability": 3,
            "area": "Recursos Humanos",
            "status": "Activo",
            "date": now[:10],
            "createdAt": now,
            "updatedAt": now,
        },
        {
            "id": 3,
            "name": "Accesos compartidos",
            "description": "Varios usuarios usan la misma cuenta para sistema legado.",
            "impact": 3,
            "probability": 3,
            "area": "Operaciones",
            "status": "En seguimiento",
            "date": now[:10],
            "createdAt": now,
            "updatedAt": now,
        },
    ]
    return rows


def ensure_data_file() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text(json.dumps(seed_data(), ensure_ascii=False, indent=2), encoding="utf-8")


def read_risks() -> list[dict]:
    ensure_data_file()
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def write_risks(risks: list[dict]) -> None:
    DATA_FILE.write_text(json.dumps(risks, ensure_ascii=False, indent=2), encoding="utf-8")


def serialize(risk: dict) -> dict:
    score = risk["impact"] * risk["probability"]
    return {**risk, "score": score, "level": risk_level(risk["impact"], risk["probability"])}


def parse_json(handler: SimpleHTTPRequestHandler) -> dict:
    length = int(handler.headers.get("Content-Length", "0"))
    if length <= 0:
        return {}
    raw = handler.rfile.read(length)
    return json.loads(raw.decode("utf-8"))


def json_response(handler: SimpleHTTPRequestHandler, payload: dict | list, status: int = 200) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


class RiskHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)

        if parsed.path == "/health":
            return json_response(self, {"status": "ok", "service": "risk-culture"})

        if parsed.path == "/api/risks":
            risks = [serialize(r) for r in read_risks()]
            risks.sort(key=lambda row: row["createdAt"], reverse=True)
            return json_response(self, risks)

        if parsed.path == "/api/dashboard":
            risks = [serialize(r) for r in read_risks()]
            summary = {
                "total": len(risks),
                "active": len([r for r in risks if r["status"] != "Mitigado"]),
                "mitigated": len([r for r in risks if r["status"] == "Mitigado"]),
                "critical": len([r for r in risks if r["level"] == "Alto" and r["status"] != "Mitigado"]),
            }
            levels = {"Alto": 0, "Medio": 0, "Bajo": 0}
            for risk in risks:
                levels[risk["level"]] += 1
            return json_response(self, {"summary": summary, "levelBreakdown": levels})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/risks":
            return json_response(self, {"message": "No encontrado"}, HTTPStatus.NOT_FOUND)

        try:
            data = parse_json(self)
        except json.JSONDecodeError:
            return json_response(self, {"message": "JSON inválido"}, HTTPStatus.BAD_REQUEST)

        required_fields = ["name", "description", "impact", "probability", "area", "date"]
        missing = [field for field in required_fields if field not in data or str(data[field]).strip() == ""]
        if missing:
            return json_response(self, {"message": f"Campos requeridos: {', '.join(missing)}"}, HTTPStatus.BAD_REQUEST)

        try:
            impact = int(data["impact"])
            probability = int(data["probability"])
        except (TypeError, ValueError):
            return json_response(self, {"message": "Impacto y probabilidad deben ser numéricos"}, HTTPStatus.BAD_REQUEST)

        if not (1 <= impact <= 5 and 1 <= probability <= 5):
            return json_response(self, {"message": "Impacto y probabilidad deben estar entre 1 y 5"}, HTTPStatus.BAD_REQUEST)

        risks = read_risks()
        new_id = max([row["id"] for row in risks], default=0) + 1
        now = utc_now()

        risk = {
            "id": new_id,
            "name": str(data["name"]).strip(),
            "description": str(data["description"]).strip(),
            "impact": impact,
            "probability": probability,
            "area": str(data["area"]).strip(),
            "status": "Activo",
            "date": str(data["date"]).strip(),
            "createdAt": now,
            "updatedAt": now,
        }

        risks.append(risk)
        write_risks(risks)
        return json_response(self, serialize(risk), HTTPStatus.CREATED)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        parts = parsed.path.strip("/").split("/")
        if len(parts) != 3 or parts[0] != "api" or parts[1] != "risks":
            return json_response(self, {"message": "No encontrado"}, HTTPStatus.NOT_FOUND)

        try:
            risk_id = int(parts[2])
        except ValueError:
            return json_response(self, {"message": "ID inválido"}, HTTPStatus.BAD_REQUEST)

        try:
            payload = parse_json(self)
        except json.JSONDecodeError:
            return json_response(self, {"message": "JSON inválido"}, HTTPStatus.BAD_REQUEST)

        status = str(payload.get("status", "")).strip()
        allowed = {"Activo", "En seguimiento", "Mitigado", "Crítico"}
        if status not in allowed:
            return json_response(self, {"message": "Estado no permitido"}, HTTPStatus.BAD_REQUEST)

        risks = read_risks()
        for row in risks:
            if row["id"] == risk_id:
                row["status"] = status
                row["updatedAt"] = utc_now()
                write_risks(risks)
                return json_response(self, serialize(row))

        return json_response(self, {"message": "Riesgo no encontrado"}, HTTPStatus.NOT_FOUND)


if __name__ == "__main__":
    ensure_data_file()
    host, port = "0.0.0.0", 8000
    print(f"Servidor iniciado en http://{host}:{port}")
    ThreadingHTTPServer((host, port), RiskHandler).serve_forever()
