const mongoose = require("mongoose");
mongoose.connect("mongodb://127.0.0.1:27017/PostApp");

let userSchema= mongoose.Schema({
    username:String,
    password:String,
    email:String,
    posts:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'post'
        }
    ],
    profilepic:{
        type:String,
        default:"default.png"
    }
})

module.exports = mongoose.model("user",userSchema);
