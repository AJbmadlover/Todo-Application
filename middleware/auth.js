function requireAuth(req,res,next){
    if(req.session && req.session.userId){
        return next();
    }

    if(req.accepts('json')){
        return res.status(401).json({error: 'unauthorized'});
    }else{
        res.redirect('/');
    }
}

module.exports = requireAuth;