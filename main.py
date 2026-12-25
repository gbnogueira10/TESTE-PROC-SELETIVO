from flask import Flask,url_for,render_template
from routes.home import home_route
from datetime import timedelta
from dotenv import load_dotenv
import secrets
import os



app = Flask(__name__)


app.secret_key = os.getenv("FLASK_SECRET_KEY")


app.register_blueprint(home_route)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5002, debug=True)