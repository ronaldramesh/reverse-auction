# TODO: Switch Project to MySQL Database 'reverse_auction_db'

## Steps to Complete

- [x] Update `reverse-auction-service/src/main/resources/application.properties` to configure MySQL datasource (host: localhost, port: 3306, username: root, password: blank) instead of H2.
- [x] Create the MySQL database 'reverse_auction_db' if it doesn't exist. (Used XAMPP's MySQL)
- [x] Execute the `database_schema.sql` script to create tables in the MySQL database.
- [x] Start the backend Spring Boot service to ensure it connects to MySQL. (Running on port 8080)
- [x] Start the frontend React app. (Running on port 5175)
- [x] Test data fetching from frontend to backend to confirm everything works without issues. (Fixed API port configuration)
