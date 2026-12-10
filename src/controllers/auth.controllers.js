import { createToken } from "../helpers/jwt.js";
import { UserModel } from "../models/users.models.js"
import bcrypt from 'bcrypt'
import { transporter } from "../config/nodemailer.js";
import jwt from "jsonwebtoken";



export const verifyToken = async (req, res) => {

 try{

    const {token} = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const  user =  await UserModel.findOne ({email : decoded.email});
    if(!user) return res.status(404).json({ msg : "usuario no encontrado"});

    user.verified = true;
    user.verificationToken = null;
    await user.save();

    res.status(200).json({msg : "correo verificado con exito"})

    } catch (error){
        console.log(error)
    res.status(400).json({ message: "Token inválido o expirado" });
    }

}
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await UserModel.findOne({ email });
        if (existingUser)
            return res.status(400).json({ message: "El correo ya está registrado" });

        const hashPasword = await bcrypt.hash(password, 10);

        const newUser = new UserModel({
            name,
            email,
            password: hashPasword,
            role: "cliente",
            verified: true,
        });

        await newUser.save();

        const token = createToken({
            id: newUser._id,
            email: newUser.email,
            role: newUser.role,
            verified: true,
        });

        res.status(201).json({
            ok: true,
            message: "Usuario registrado con éxito.",
            token,
            role: newUser.role,
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
            },
        });

    } catch (error) {
        console.error("ERROR REGISTER USER:", error);
        res.status(500).json({ message: "Error al registrar el usuario" });
    }
};


export async function login (req, res){

    try{
         const {email,password}=req.body;
         const userFound = await UserModel.findOne({email});
         
        if(!userFound){
            return res.status(404).json ({ok:false,msg:"correo no registrado"});
        }

        const isValid = await bcrypt.compare(password, userFound.password);

        if(!isValid){
          return res.status(400).json({ok: false , msg : "contraseña incorrecta"});  
        }

        const token = createToken({
          id: userFound._id,
          email: userFound.email,
          role: userFound.role,
          verified: true,
        });

        res.status(200).json({
          ok: true,
          token,
          role: userFound.role,
          user: {
            _id: userFound._id,
            name: userFound.name,
            email: userFound.email,
            role: userFound.role,
          }
        });

    }catch(error){
        console.log(error)
        return res.status(500).json({ok: false, msg:"error interno"})
    }
}
