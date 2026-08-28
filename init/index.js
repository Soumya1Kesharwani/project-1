const mongoose=require('mongoose');
const initData=require("./data.js");
const Listing=require('../models/listings.js');


main()
.then(()=>{ 
    console.log("connected to DB");
})
.catch((err)=>{
    console.log(err);
});


async function main(){
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderLust")
}

const initDB=async()=>{
    await Listing.deleteMany({});
    initData.data=initData.data.map((obj)=>({
        ...obj,owner:"6a8820fa16fa91115ba9338e"
    }));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
}

initDB();