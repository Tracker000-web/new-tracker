from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/api/me")
def me():
    # TEMP: replace with real auth later
    return jsonify({
        "user_id": 1,
        "name": "Admin",
        "role": "admin"
    })

@app.route("/api/save-cell", methods=["POST"])
def save_cell():
    user_role = request.headers.get("X-Role")

    if user_role != "admin":
        return {"error": "Forbidden"}, 403

    return {"status": "saved"}

app.run(debug=True)

from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/api/me")
def me():
    # TEMP: replace with real auth later
    return jsonify({
        "user_id": 1,
        "name": "Admin",
        "role": "admin"
    })

@app.route("/api/save-cell", methods=["POST"])
def save_cell():
    user_role = request.headers.get("X-Role")

    if user_role != "admin":
        return {"error": "Forbidden"}, 403

    return {"status": "saved"}

app.run(debug=True)
