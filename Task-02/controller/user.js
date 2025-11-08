// const {v4: uuidv4} = require('uuid')
const User = require('../model/user')
const {setUser,getUser} = require('../util/auth');

async function userSignup(req,res){
    const {name,email,userName,password,confirmPassword,role} = req.body;
    if(!name || !email || !userName || !password || !confirmPassword || !role){
        return res.Status(400).json({"error": "all Field required"});
    }
    await User.create({
        name,
        email,
        userName,
        password,
        confirmPassword,
        role
    });
    
    return res.render("login");  
}
async function userLogin(req,res){
    const {userName, password} = req.body;

    const user = await User.findOne({userName,password});
    if(!user){
        return res.render("login",{"error": "user not found create Account"})
    }

    // const sessionId = uuidv4();
    // setUser(sessionId,user);
    const token = setUser(user);
    res.cookie("uid", token);
    return res.redirect("/");

}

module.exports = {
    userSignup,
    userLogin
}