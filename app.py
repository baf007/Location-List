from datetime import date, datetime
from flask import Flask, render_template, request, jsonify
from models import db, Point
from sqlalchemy.exc import OperationalError

app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///database.db"

db.init_app(app)

with app.app_context():
	db.create_all()

@app.route("/")
def index():
	return render_template("index.html")

@app.route("/points")
def get_points():

	points = Point.query.all()

	return [
		{
			"id": p.id,
			"name": p.name,
			"address": p.address,
			"lat": p.latitude,
			"lon": p.longitude,
			"type": p.type,
			"firstVisited": p.firstVisited,
			"lastVisited": p.lastVisited,
			"dayOrderFirst": p.dayOrderFirst,
			"dayOrderLast": p.dayOrderLast,
			"stillExists": p.stillExists,
			"beenIn": p.beenIn,
			"parentID": p.parentID
		}
		for p in points
	]

@app.route("/points", methods=["POST"])
def add_point():

	data = request.get_json()

	point = Point(
		name=None if data["name"] == "" else data["name"],
		address=None if data["address"] == "" else data["address"],
		latitude=data["lat"],
		longitude=data["lon"],
		type=None if data["type"] == "none" else data["type"],
		firstVisited=datetime.strptime(data["firstVisited"], "%Y-%m-%d").date() if data["firstVisited"] else None,
		lastVisited=datetime.strptime(data["lastVisited"], "%Y-%m-%d").date() if data["lastVisited"] else None,
		dayOrderFirst=None if data["dayOrderFirst"] == "" else data["dayOrderFirst"],
		dayOrderLast=None if data["dayOrderLast"] == "" else data["dayOrderLast"],
		stillExists=data["stillExists"],
		beenIn=data["beenIn"],
		parentID=data["parentID"]
	)

	try:
		db.session.add(point)
		db.session.commit()

	except OperationalError as e:
		db.session.rollback()
		return jsonify({
			"error": "Database is currently locked. Write or revert changes to continue.",
			"details": str(e)
		}), 503

	return jsonify({
		"id": point.id,
		"name": point.name,
		"address": point.address,
		"lat": point.latitude,
		"lon": point.longitude,
		"type": point.type,
		"firstVisited": point.firstVisited,
		"lastVisited": point.lastVisited,
		"dayOrderFirst": point.dayOrderFirst,
		"dayOrderLast": point.dayOrderLast,
		"stillExists": point.stillExists,
		"beenIn": point.beenIn,
		"parentID": point.parentID
	})

@app.route("/update_points", methods=["POST"])
def update_points():
	edited_points = request.get_json()

	if not isinstance(edited_points, list):
		return jsonify({"error": "Expected a list of locations."}), 400

	try:
		for point_data in edited_points:
			point = db.session.get(Point, point_data.get("id"))

			if point is None:
				continue

			last_visited = point_data.get("lastVisited")

			point.lastVisited = (
				date.fromisoformat(last_visited)
				if last_visited
				else None
			)
			point.dayOrderLast = point_data.get("dayOrderLast")

		db.session.commit()

		return jsonify({
			"message": f"Successfully updated {len(edited_points)} locations."
		})

	except Exception as e:
		db.session.rollback()
		return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
	app.run(debug=True)