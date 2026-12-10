import mysql.connector

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="akp2005",
    database="myproject"
)

if db.is_connected():
    print("Database Connected Successfully")