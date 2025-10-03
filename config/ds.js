//to configure my dbs

const mongoose = require('mongoose');

const logger = require('../middleware/logger');

async function connectDB(uri){
    try{
        await mongoose.connect(uri, {

        });
        logger.info(`MonogDB connected`);
    }
    catch(error){
        logger.error(`MongoDB connection error`,  {message: error.message})
        throw error;
    }
}
console.log("Mongo URI:", process.env.MONGO_URI);

module.exports = connectDB;