const mongoose = require("mongoose");

const dbConnect = async() => {
    try {
    
        await mongoose.connect(process.env.MONGO_URI)
             
                 console.log("DB connected successfully");
}

        catch(error) {
            console.log(error);
            console.log("DB connection failed");
         process.exit(1);
    }
}

module.exports = dbConnect;
