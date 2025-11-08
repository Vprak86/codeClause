const express = require('express');
const path = require('path');

const urlRouter = require('./routes/url')
const staticRouter = require('./routes/staticRouter');
const userRouter = require('./routes/user');
const cookieParser = require('cookie-parser');
const { checkForAuthentication,restrictTo} = require('./middleware/auth')

const connectToDB = require('./connect')


const app = express();

app.set('view engine', 'ejs');
app.set("views",path.resolve("./views"))
app.use('/public', express.static(path.join(__dirname, 'public')));

connectToDB('mongodb+srv://krvprakhar_db_user:x5tHfzmwYRnFoDGA@url-short.js5mkrf.mongodb.net/?retryWrites=true&w=majority&appName=url-short').then(()=>{
    console.log("DB connected");
})

app.use(express.json());
app.use(express.urlencoded({extended:false}));
app.use(cookieParser());
app.use(checkForAuthentication)

app.use('/url',restrictTo(["NORMAL","ADMIN"]), urlRouter);

app.use('/user',userRouter);

app.use('/', staticRouter);


app.listen(8002,()=>{
    console.log("app is listening");
})
