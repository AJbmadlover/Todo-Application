const express = require('express');

const router = express.Router();

const {body, validationResult} = require('express-validator');

const bcrypt = require('bcryptjs');

const User = require('../models/Users');

const logger = require('../middleware/logger');


//signup route

router.post('/signup',
    body('username').isLength({min:3 }).trim().escape(),
    body('password').isLength({min:8}),

    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if(!errors.isEmpty()){
                return res.status(400).render('layout', {title:'Error', body: `<p>Validation error</p>`})
            }
            const {username, password} = req.body;
            const exisiting = await User.findOne({username});

            if(exisiting){
                return res.status(400).render('layout', {title: 'Error', body:`<p>Username is taken </p>`});
            }

            const passwordHash = await bcrypt.hash(password, 12);

            const user = await User.create({username, passwordHash});

            req.session.userId = user._id;

            logger.info('User Signed Up ',{username});

            res.redirect('/dashboard');
        }
        catch(error){
            next(error);
        }
    }
);


//login route

router.post('/login', 
    body('username').isLength({min:3}).trim().escape(),
    body('password').isLength({min:8}),

    async (req,res,next)=>{
        try{
            const {username, password} = req.body;

            const user = await User.findOne({username});
            if(!user){
                return res.status(400).render('layout', {title: 'Error', body:`<p>Invalid username</p>`});
            }

            const ok = await bcrypt.compare(password, user.passwordHash);

            if(!ok){
                return res.status(400).render('layout', {title: 'Error', body:`<p>Invalid password</p>`});
            }

            req.session.userId = user._id;
            logger.info('User logged in ', {username});

            res.redirect('/dashboard');
        }
        catch(error){
            next(error)
        }
    }
)

router.get('/logout', (req,res)=>{
    const username = req.session?.username;

    req.session.destroy(err =>{
        if(err){
            return res.status(500).send('Could not logout.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/');
    });

});


module.exports = router;