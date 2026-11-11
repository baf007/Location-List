
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Point(db.Model):

	id = db.Column(db.Integer, primary_key=True)

	name = db.Column(db.String(100))

	address = db.Column(db.String(100))

	latitude = db.Column(db.Float)

	longitude = db.Column(db.Float)

	type = db.Column(db.String(50))

	firstVisited = db.Column(db.Date)

	lastVisited = db.Column(db.Date)

	dayOrderFirst = db.Column(db.Integer)

	dayOrderLast = db.Column(db.Integer)

	stillExists = db.Column(db.Integer)

	beenIn = db.Column(db.Integer)

	parentID = db.Column(db.Integer)