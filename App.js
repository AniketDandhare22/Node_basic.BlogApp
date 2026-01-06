const express = require("express");
const app = express();
const cookieParser = require('cookie-parser')
const jwt =require("jsonwebtoken")
const bcrypt = require('bcrypt');
const userModel =require("./db/user")
const postModel =require("./db/post")
const path = require("path")
const upload = require('./config/multerconfig');

let saltround=10;
let port = 5500;
app.listen(port);

// MiddleWare:
app.use(express.json());
app.use(cookieParser())
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname,"public")));
app.set("view engine","ejs");
//Middle-ware for checking Auth in Protected Routes
function isLoggedIn(req,res,next){
    let ID = req.cookies.token;
    if(ID==='') res.redirect("/invalid-user");
    let user = jwt.verify(ID,"shhhhhh")
    req.user = user;
    next();
}

//Request
app.get("/",(req,res)=>{
    res.render("login");
})

app.post("/login",async (req,res)=>{
    let{email,password} = req.body;
    let userCheck =await userModel.findOne({email});
    if(!userCheck){
        res.redirect("/");
    }
    bcrypt.compare(password,userCheck.password,(err,result)=>{
        if(result){
            let token = jwt.sign({Name:userCheck.username , email},"shhhhhh");
            res.cookie("token",token);
            res.redirect("/view");
        } 
    })

})

app.post("/signin",(req,res)=>{
    let{username,password,email} = req.body;
    bcrypt.genSalt(saltround,(err,salt)=>{
        bcrypt.hash(password,salt,async (err,hash)=>{
            await userModel.create({
                username,
                email,
                password:hash,
            });

            let token = jwt.sign({Name:username,email},"shhhhhh");
            res.cookie("token",token);
            res.redirect("/view");
        })
    })
})

app.get("/view",isLoggedIn,async (req,res)=>{
    let content = await userModel.findOne({email: req.user.email}).populate("posts");
    res.render("main",{user:req.user.Name ,content: content ,Aimg:content.profilepic});
})

app.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/")
})

//postUpload
app.post("/create/post",isLoggedIn,async (req,res)=>{
    let{title, details} =req.body;
    let currentUser = await userModel.findOne({email:req.user.email})
    let content = await postModel.create({
        postdetail:details,
        title,
        user:currentUser._id
    })
    currentUser.posts.push(content._id);
    await currentUser.save();
    res.redirect("/view");
})

app.get("/setting",isLoggedIn,(req,res)=>{
    res.render("avatar")
})

app.post("/profile/change",upload.single("image"),isLoggedIn,async (req,res)=>{
    let currentUser = await userModel.findOne({email:req.user.email});
    currentUser.profilepic = req.file.filename;
    currentUser.save();
    res.redirect("/view");
})

// 404 handler - must come **after all routes**
app.use((req, res, next) => {
    res.status(404).render("error", { 
        status: 404, 
        message: "Page Not Found", 
        error: {} 
    });
});