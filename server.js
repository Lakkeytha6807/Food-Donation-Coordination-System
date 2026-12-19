
require('dotenv').config();

const app = require('./App');
const connectDb = require('./config/db');

const startServer = async () => {
    try {
        await connectDb();

        const PORT = process.env.PORT || process.env.port || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
};

startServer();
