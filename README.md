# Database-Management-Project-2

A database-driven website for managing Anna Johnson's flooring sales and installation business.

## Required Software

- Node.js and npm
- Git
- XAMPP (Apache and MySQL)
- Visual Studio Code (recommended)

## Database Configuration

The application uses a local database managed through XAMPP.
The database connection is configured using environment variables stored in a `.env` file in the root directory.

Create a `.env` file

The default configuration is:

```ini
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=project2
PORT=3000
```

(Modify these values if your local database configuration differs.)

**Do not commit the `.env` file to GitHub.**

## Setup Instructions

### 1. Install the Project

Clone the repository:

```bash
git clone https://github.com/kaylahav05/Database-Management-Project-2.git
cd Database-Management-Project-2
```

Install the required dependencies:

```bash
npm ci
```

### 2. Initialize the Database

1. Open the XAMPP Control Panel.
2. Start Apache and MySQL.
3. Go to http://localhost/phpmyadmin.
4. Open the SQL tab.
5. Execute the following SQL statement:

```sql
CREATE DATABASE IF NOT EXISTS project2
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Verify the database connection by running:

```bash
npm run test:db
```

You should see:

```text
Database connected successfully!
```

Database table creation and sample data instructions will be added once the database schema is completed.

### 3. Start the Application

From the root directory, run:

```bash
npm run dev
```

### 4. Access the Website

Open a web browser and navigate to:

http://localhost:3000

### 5. Test Accounts

To be added once authentication is implemented.

## Contributions

### Kayla Havey
To be updated

### Partner Name

To be updated throughout development.

### Hours Spent Working Together

To be updated throughout development.
