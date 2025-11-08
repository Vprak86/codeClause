

// const sessionIdToUserMap = new Map();

// function setUser(id,user){
//     sessionIdToUserMap.set(id,user);
// }

// function getUser(id){
//     return sessionIdToUserMap.get(id);
// }

// module.exports ={
//     setUser,
//     getUser
// }


const jwt = require('jsonwebtoken');
const secret = "sud@#63920"

function setUser(user){
    
    return jwt.sign({
        _id:user._id,
        user: user.userName,
        email: user.email,
        role:user.role},
        secret);
}

function getUser(token){
    if(!token) return null;
    try {
        const user =  jwt.verify(token,secret);
        return user
    } catch (err) {
         console.error("JWT verification failed:", err.message);
        return null;
    }
    
}

module.exports ={
    setUser,
    getUser
}