from flask import Flask, render_template, request, jsonify
from models import db, Point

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
		name=data["name"],
		address=data["address"],
		latitude=data["lat"],
		longitude=data["lon"],
		type=data["type"],
		firstVisited=data["firstVisited"],
		lastVisited=data["lastVisited"],
		dayOrderFirst=data["dayOrderFirst"],
		dayOrderLast=data["dayOrderLast"],
		stillExists=data["stillExists"],
		beenIn=data["beenIn"],
		parentID=date["parentID"]
	)

	db.session.add(point)
	db.session.commit()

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

if __name__ == "__main__":
	app.run(debug=True)