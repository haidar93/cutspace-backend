import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith("Bearer")) {
            return res.status(401).json({ message: "Akses ditolak. Token tidak ditemukan"});
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
            id: number;
            role: "admin" | "barber" | "customer";
        };

        req.user = decoded;

        next();
    } catch (error) {
        return res.status(401).json({ message: "Token tidak valid atau sudah kadaluwarsa."});
    };
}

export const authrizeRole = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: "Akses ditolak. Silahkan login" });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden. Anda tidak memilki aksses ke halaman ini." });
        }

        next()
  };
};