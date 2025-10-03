const app = require('./app');

const logger = require('./middleware/logger');

const port = process.env.PORT || 4000;

app.listen(port, ()=>{
    logger.info(`Server is running on port ${port}`);
});

