from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token,
    jwt_required, get_jwt_identity
)

from models import db, Car, User

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///cars.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = "super-secret-key"  # CHANGE IN PROD

db.init_app(app)
jwt = JWTManager(app)

with app.app_context():
    db.create_all()

# -----------------------
# AUTH ROUTES
# -----------------------

@app.route("/register", methods=["POST"])
def register():
    data = request.json
    if User.query.filter_by(username=data["username"]).first():
        return jsonify({"message": "User already exists"}), 400

    user = User(username=data["username"])
    user.set_password(data["password"])

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered"}), 201


@app.route("/login", methods=["POST"])
def login():
    data = request.json
    user = User.query.filter_by(username=data["username"]).first()

    if not user or not user.check_password(data["password"]):
        return jsonify({"message": "Invalid credentials"}), 401
    token = create_access_token(identity=str(user.id))
    print(user.id)
    # token = create_access_token(identity=user.id)
    return jsonify(access_token=token)


# -----------------------
# PROTECTED CAR ROUTES
# -----------------------

@app.route("/cars", methods=["GET"])
@jwt_required()
def get_cars():
    user_id = int(get_jwt_identity())
    cars = Car.query.filter_by(user_id=user_id).all()
    return jsonify([car.to_dict() for car in cars])



@app.route("/cars", methods=["POST"])
@jwt_required()
def create_car():
    user_id = int(get_jwt_identity())
    data = request.json

    car = Car(
        brand=data["brand"],
        model=data["model"],
        year=data["year"],
        user_id=user_id
    )

    db.session.add(car)
    db.session.commit()

    return jsonify(car.to_dict()), 201



@app.route("/cars/<int:car_id>", methods=["PUT"])
@jwt_required()
def update_car(car_id):
    user_id = int(get_jwt_identity())
    car = Car.query.filter_by(id=car_id, user_id=user_id).first_or_404()

    data = request.json
    car.brand = data.get("brand", car.brand)
    car.model = data.get("model", car.model)
    car.year = data.get("year", car.year)

    db.session.commit()
    return jsonify(car.to_dict())


@app.route("/cars/<int:car_id>", methods=["DELETE"])
@jwt_required()
def delete_car(car_id):
    user_id = int(get_jwt_identity())
    car = Car.query.filter_by(id=car_id, user_id=user_id).first_or_404()

    db.session.delete(car)
    db.session.commit()

    return jsonify({"message": "Car deleted"})



if __name__ == "__main__":
    app.run(debug=True)
