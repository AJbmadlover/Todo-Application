const logger = require('./logger');



function errorHandler(err,req,res,next){
    logger.error('Unhandled error', {message: err.message, stack : err.stack});

    const status = err.status || 500;

    if (req.accepts('json')){
        return res.status(status).json({error: err.message || 'Internal Server Error'});
    }
    else{
        res.status(status).render('layout', {title: 'Error', body: `<h2>Error:${err.message}</h2>`})
    }
}


module.exports = errorHandler;