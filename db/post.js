const mongoose = require("mongoose");

let postSchema= mongoose.Schema({
    postdetail:String,
    title:String,
    user:
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'user'
        }
    ,
    date:{
        type:Date,
        default:Date.now
    }
})

module.exports = mongoose.model("post",postSchema);