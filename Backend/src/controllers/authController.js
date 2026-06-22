const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

//sign up
exports.signUp = async(req, res) => {
    try {
        // fetch data
        const { firstName, lastName, email, password, confirmPassword } = req.body;
         
        //validation

        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the input fields"
            })
        }
        if (password.length < 8) {
    return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
    })
}
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Password and ConfirmPassword not matches ",
            })
        }
        //check is user already registered or not
        const normalizedEmail = email.trim().toLowerCase();
        const isUserExist = await User.findOne({ email: normalizedEmail });
        if (isUserExist) {
            return res.status(400).json({
                success: false,
                message: "Email is already registered"
            })
        }
        //hash the password
        const hashedPassword = await bcrypt.hash(password, 10)
      
        //generate Profile picture
        const profilePicture = `https://api.dicebear.com/9.x/initials/svg?seed=${firstName}%20${lastName}`
        
        //create entry in db
        const newUser = await User.create({
            firstName: firstName,
            lastName: lastName,
            email: normalizedEmail ,
            password: hashedPassword,
            profilePicture: profilePicture,
        });

        const userResponse = await User.findById(newUser._id)
  .select("-password");
        return res.status(201).json({
            success: true,
            message: "SignUp Successfully",
           user:userResponse,
        })
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server error",
            
        })
        
    }
    
}

//login
exports.login = async (req, res) => {
    try {
        //fetch data
        const { email, password } = req.body;
       
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the input fields"
            })
        }

       

        const normalizedEmail = email.trim().toLowerCase();
        const isUserRegistered = await User.findOne({ email:  normalizedEmail });

        if (!isUserRegistered) {
            return res.status(404).json({
                success: false,
                message: "Email not registered ",
                
            })
        }
        //password verify
        const isPasswordMatched = await bcrypt.compare(password, isUserRegistered.password);

        
        if (isPasswordMatched) {
            //token generate
            const payload = {
                email: normalizedEmail,
                userId: isUserRegistered._id,
            }
            const token = jwt.sign(payload, process.env.JWT_SECRET, {
                expiresIn: "1h"
            });
            
        const userDetails =
 await User.findById(
   isUserRegistered._id
 ).select("-password");

        //return response
        return res.status(200).json({
            success: true,
            message: "Login Successfully",
            token: token,
            user: userDetails,
            
        })
    }
        
        else {
            return res.status(400).json({
                success: false,
                message: "Incorrect password"
            });
        }

        
        
    
    }
    catch (error) {
        
        return res.status(500).json({
            success: false,
            message:"Internal Server error"
        })
    }


}

exports.getAllUsers = async (req, res) => {
    try {
        
       

        //validation
        if (!req.user || !req.user.userId) {
            return res.status(401).json({
                success: false,
                message:"Something went wrong during  fetching userId",
            })
        }
        const userId = req.user.userId;
        const allUsers = await User.find({ _id: { $ne: userId } }).select("-password");

        //return response
        return res.status(200).json({
            success: true,
            message: "Successfully fetched all users",
            allUsers: allUsers,
        });


    } catch (error) {
        console.log(error);
        return res.status(500).json({

            success: false,
            message:"Internal Server error ",
        })
    }
}