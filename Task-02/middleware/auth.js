
const {getUser} = require('../util/auth');


function checkForAuthentication(req,res,next){
    const tokenCookie = req.cookies?.uid;
    req.user = null;
    if(!tokenCookie)  return next();

    const user = getUser(tokenCookie);
    req.user = user;
    return next();
}

// async function restrictToLoginUserOnly(req,res,next){
//     const userUid = req.cookies?.uid;
//     if(!userUid) return res.redirect("login");

//     const user = getUser(userUid);
//     if(!user) return res.redirect("login");

//     req.user = user;
//     next();
// }

// async function checkAuth(req,res,next){
//     const userUid = req.cookies?.uid;

//     const user = getUser(userUid);

//     req.user = user;
//     next();
// }

function restrictTo(roles= ["NORMAL"]){
    return function(req,res,next){
        if(!req.user) return res.redirect("/login");
        if(!roles.includes(req.user.role)){
            return res.end("UnAuthorized");
        }
        return next();
    }
}

module.exports = {
    checkForAuthentication,
    restrictTo,
}