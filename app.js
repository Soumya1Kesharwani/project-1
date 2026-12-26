const express=require('express');
const app=express();
const mongoose=require('mongoose');
const path=require('path');
const methodOverride=require('method-override');
const ejsMate=require('ejs-mate');
const ExpressError=require("./utils/ExpressError.js")
const session=require("express-session")
const {MongoStore}=require('connect-mongo');
const flash=require("connect-flash")
const passport=require("passport");
const localStrategy=require("passport-local");
const User=require("./models/user.js");

if (process.env.NODE_ENV!="production"){
    require("dotenv").config();
}


const listingRouter=require("./routes/listing.js")
const reviewRouter=require("./routes/review.js")
const userRouter=require("./routes/user.js");
const dbURL=process.env.ATLASDB_URL;

main()
.then(()=>{
    console.log("connected to DB");
})
.catch((err)=>{
    console.log(err);
});


async function main(){
    await mongoose.connect(dbURL);
} 

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true})) 
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")))

const store=MongoStore.create({
    mongoUrl:dbURL,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter:24*3600,
})

store.on("error",(error)=>{
    console.log("ERROR in MONGO SESSION STORE",error)
})
const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie: {
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true    //cross-scripting attack
    },
};




app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));


passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error")
    res.locals.currUser=req.user;
    next();
});

// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student@gmail.com",
//         username:"delta-student"
//     });
//     let registeredUser=await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
const initData = require("./init/data.js");
const Listing = require("./models/listings.js");

app.get("/seed-db", async (req, res) => {
    try {
        await Listing.deleteMany({});
        let defaultUser = await User.findOne({});
        if (!defaultUser) {
            defaultUser = await User.register(
                new User({ email: "admin@roamnest.com", username: "admin" }),
                "admin123"
            );
        }
        const listingsToInsert = initData.data.map((obj) => ({
            ...obj,
            owner: defaultUser._id,
        }));
        await Listing.insertMany(listingsToInsert);
        res.send("<h1>Success!</h1><p>Successfully seeded " + listingsToInsert.length + " listings into your MongoDB Atlas cloud database!</p><p><a href='/listings'>Click here to view all listings</a></p>");
    } catch (err) {
        res.status(500).send("Error seeding DB: " + err.message);
    }
});

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);


//Error
app.all("/{*splat}",(req,res,next)=>{
    next(new ExpressError(404,"Page not found"))
})


app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong"}=err;
    //res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs",{err});
})


app.listen(8080,()=>{
    console.log('server is listening to port 8080');
})


