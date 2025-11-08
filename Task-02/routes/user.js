
const { userSignup, userLogin } = require("../controller/user");

const router = require('express').Router();

router.post('/',userSignup);
router.post('/login',userLogin);

module.exports = router;